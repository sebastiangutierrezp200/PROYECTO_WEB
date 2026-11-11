import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import {
  rememberSignedUpload,
  saveUploadedBlob,
  saveUploadedBlobAsync,
  readUploadedBlobAsync,
} from "@/lib/demo-db";
import { z } from "zod";

const formats: Record<string, { bucket: string; ext: string; max: number }> = {
  "image/jpeg": { bucket: "images", ext: "jpg", max: 15 },
  "image/jpg": { bucket: "images", ext: "jpg", max: 15 },
  "image/png": { bucket: "images", ext: "png", max: 15 },
  "image/webp": { bucket: "images", ext: "webp", max: 15 },
  "image/avif": { bucket: "images", ext: "avif", max: 15 },
  "image/gif": { bucket: "images", ext: "gif", max: 15 },
  "video/mp4": { bucket: "videos", ext: "mp4", max: 100 },
  "video/webm": { bucket: "videos", ext: "webm", max: 100 },
  "audio/mpeg": { bucket: "audio", ext: "mp3", max: 25 },
  "audio/mp3": { bucket: "audio", ext: "mp3", max: 25 },
  "audio/wav": { bucket: "audio", ext: "wav", max: 25 },
  "audio/x-wav": { bucket: "audio", ext: "wav", max: 25 },
  "audio/ogg": { bucket: "audio", ext: "ogg", max: 25 },
  "audio/mp4": { bucket: "audio", ext: "m4a", max: 25 },
  "application/pdf": { bucket: "documents", ext: "pdf", max: 20 },
};

function inferMimeAndFormat(name: string, reportedMime?: string) {
  let mime = (reportedMime || "").toLowerCase().trim();
  const ext = (name.split(".").pop() || "").toLowerCase();

  if (!mime || mime === "application/octet-stream" || !formats[mime]) {
    const extMap: Record<string, string> = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      gif: "image/gif",
      avif: "image/avif",
      mp4: "video/mp4",
      webm: "video/webm",
      mp3: "audio/mpeg",
      wav: "audio/wav",
      ogg: "audio/ogg",
      m4a: "audio/mp4",
      pdf: "application/pdf",
    };
    if (extMap[ext]) {
      mime = extMap[ext];
    }
  }

  const format = formats[mime] || { bucket: "images", ext: ext || "jpg", max: 15 };
  return { mime: mime || "image/jpeg", format };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const fileParam = searchParams.get("file");
  if (!fileParam) {
    return NextResponse.json({ error: "Archivo no especificado." }, { status: 400 });
  }

  if (fileParam.startsWith("http://") || fileParam.startsWith("https://")) {
    return NextResponse.redirect(fileParam, 307);
  }

  const found = await readUploadedBlobAsync(fileParam);
  if (!found) {
    return NextResponse.json({ error: "Archivo no encontrado." }, { status: 404 });
  }

  return new Response(new Uint8Array(found.buffer), {
    status: 200,
    headers: {
      "Content-Type": found.mime,
      "Content-Length": String(found.buffer.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Accept-Ranges": "bytes",
    },
  });
}

export async function PUT(request: Request) {
  try {
    await requireUser("media", "create");
    const { searchParams } = new URL(request.url);
    const bucket = searchParams.get("bucket") || "images";
    const objectPath = searchParams.get("path") || "";
    if (!objectPath || objectPath.includes("..")) {
      return NextResponse.json({ error: "Ruta no válida." }, { status: 400 });
    }
    const mime =
      request.headers.get("content-type") || "application/octet-stream";
    const arrayBuffer = await request.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (buffer.byteLength <= 0) {
      return NextResponse.json({ error: "Archivo vacío." }, { status: 400 });
    }
    const saved = await saveUploadedBlobAsync(bucket, objectPath, buffer, mime);
    return NextResponse.json({ ok: true, ...saved });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error ? e.message : "Error al almacenar el archivo.",
      },
      { status: 400 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const { db, user } = await requireUser("media", "create");
    const contentType = request.headers.get("content-type") || "";

    // 1. Direct multipart form upload (recommended, instant single request)
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      if (!file) {
        return NextResponse.json(
          { error: "No se seleccionó ningún archivo." },
          { status: 400 },
        );
      }

      const rawName = (formData.get("name") as string) || file.name || "archivo";
      const { mime, format } = inferMimeAndFormat(rawName, file.type);

      if (file.size > format.max * 1024 * 1024) {
        return NextResponse.json(
          { error: `El archivo supera el límite permitido de ${format.max} MB.` },
          { status: 400 },
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const objectPath = `${user.id}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${format.ext}`;

      const { url: publicUrl, size: storedSize } = await saveUploadedBlobAsync(
        format.bucket,
        objectPath,
        buffer,
        mime,
      );

      const cleanTitle = rawName.replace(/\.[^.]+$/, "");
      const { data: id, error } = await db.rpc("cms_write", {
        p_table: "media",
        p_mode: "save",
        p_data: {
          file_name: objectPath.split("/").pop(),
          original_name: rawName,
          mime_type: mime,
          url: publicUrl,
          storage_path: `${format.bucket}/${objectPath}`,
          title: cleanTitle,
          alt_text: cleanTitle,
          caption: cleanTitle,
          file_size: storedSize,
          in_gallery: false,
          status: "draft",
        },
      });

      if (error) throw error;
      revalidatePath("/", "layout");
      revalidatePath("/admin");
      revalidatePath("/admin/media");
      return NextResponse.json({ id, url: publicUrl, ok: true });
    }

    // 2. Multi-step JSON upload protocol (for compatibility)
    const jsonBody = await request.json();
    const input = z
      .object({
        step: z.enum(["sign", "complete"]),
        name: z.string().min(1).max(200),
        mime: z.string().optional(),
        size: z.number().positive(),
        path: z.string().optional(),
      })
      .parse(jsonBody);

    const { mime, format } = inferMimeAndFormat(input.name, input.mime);

    if (input.size > format.max * 1024 * 1024) {
      return NextResponse.json(
        { error: `Tipo o tamaño no permitido (máximo ${format.max} MB).` },
        { status: 400 },
      );
    }

    if (input.step === "sign") {
      const path = `${user.id}/${crypto.randomUUID()}.${format.ext}`;
      rememberSignedUpload(path, mime, input.size);
      const { data, error } = await db.storage
        .from(format.bucket)
        .createSignedUploadUrl(path);
      if (error) throw error;
      return NextResponse.json({
        bucket: format.bucket,
        path,
        token: data.token,
      });
    }

    const path = input.path || "";
    if (
      !path.startsWith(`${user.id}/`) ||
      path.includes("..") ||
      path.split("/").length !== 2
    ) {
      throw new Error("Ruta no válida.");
    }

    const { data: info } = await db.storage
      .from(format.bucket)
      .info(path);

    const storedSize = Number(info?.size ?? input.size);
    if (!Number.isFinite(storedSize) || storedSize <= 0) {
      throw new Error("El archivo guardado no es válido.");
    }

    const {
      data: { publicUrl },
    } = db.storage.from(format.bucket).getPublicUrl(path);

    const { data: existing } = await db
      .from("media")
      .select("id")
      .eq("storage_path", `${format.bucket}/${path}`)
      .maybeSingle();

    if (existing) return NextResponse.json({ id: existing.id, url: publicUrl });

    const cleanTitle = input.name.replace(/\.[^.]+$/, "");
    const { data: id, error } = await db.rpc("cms_write", {
      p_table: "media",
      p_mode: "save",
      p_data: {
        file_name: path.split("/").pop(),
        original_name: input.name,
        mime_type: mime,
        url: publicUrl,
        storage_path: `${format.bucket}/${path}`,
        title: cleanTitle,
        alt_text: cleanTitle,
        caption: cleanTitle,
        file_size: storedSize,
        in_gallery: false,
        status: "draft",
      },
    });

    if (error) throw error;
    revalidatePath("/", "layout");
    revalidatePath("/admin");
    revalidatePath("/admin/media");
    return NextResponse.json({ id, url: publicUrl, ok: true });
  } catch (e) {
    return NextResponse.json(
      {
        error: e instanceof Error ? e.message : "No se pudo subir el archivo.",
      },
      { status: 400 },
    );
  }
}
