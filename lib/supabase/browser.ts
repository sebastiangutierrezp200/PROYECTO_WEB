"use client";
import { createBrowserClient } from "@supabase/ssr";

function createLocalStorageAdapter() {
  return {
    storage: {
      from(bucket: string) {
        return {
          async uploadToSignedUrl(
            objectPath: string,
            _token: string,
            file: File,
          ) {
            try {
              const res = await fetch(
                `/api/media?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(objectPath)}`,
                {
                  method: "PUT",
                  headers: {
                    "Content-Type": file.type || "application/octet-stream",
                  },
                  body: file,
                },
              );
              if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                return {
                  data: null,
                  error: new Error(err.error || "No se pudo subir el archivo."),
                };
              }
              return { data: { path: objectPath }, error: null };
            } catch (e) {
              return {
                data: null,
                error:
                  e instanceof Error
                    ? e
                    : new Error("Error de red al subir el archivo."),
              };
            }
          },
        };
      },
    },
  };
}

export function supabaseBrowser(): any {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (
    !url ||
    !key ||
    url.includes("127.0.0.1:56321") ||
    url.includes("localhost:56321")
  ) {
    return createLocalStorageAdapter();
  }
  const client: any = createBrowserClient(url, key);
  const origFrom = client.storage.from.bind(client.storage);
  client.storage.from = (bucket: string) => {
    const bucketClient = origFrom(bucket);
    const origUpload = bucketClient.uploadToSignedUrl.bind(bucketClient);
    bucketClient.uploadToSignedUrl = async (
      objectPath: string,
      token: string,
      file: File | Blob,
      opts?: any,
    ) => {
      if (token === "demo-upload-token") {
        return createLocalStorageAdapter()
          .storage.from(bucket)
          .uploadToSignedUrl(objectPath, token, file as File);
      }
      return origUpload(objectPath, token, file, opts);
    };
    return bucketClient;
  };
  return client;
}
