"use client";
import { createBrowserClient } from "@supabase/ssr";

export function supabaseBrowser(): any {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return {
      storage: {
        from(_bucket: string) {
          return {
            async uploadToSignedUrl(
              _path: string,
              _token: string,
              _file: File,
            ) {
              return { data: { path: _path }, error: null };
            },
          };
        },
      },
    };
  }
  return createBrowserClient(url, key);
}
