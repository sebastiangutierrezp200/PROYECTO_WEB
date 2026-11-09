import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import {
  rememberSignedUpload,
  saveUploadedBlob,
  readUploadedBlob,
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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const fileParam = searchParams.get("file");
  if (!fileParam) {
    return NextResponse.json({ error: "Archivo no especificado." }, { status: 400 });
  }
  const found = readUploadedBlob(fileParam);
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
    const saved = saveUploadedBlob(bucket, objectPath, buffer, mime);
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
    const input = z
      .object({
        step: z.enum(["sign", "complete"]),
        name: z.string().min(1).max(200),
        mime: z.string(),
        size: z.number().positive(),
        path: z.string().optional(),
      })
      .parse(await request.json());
    const format = formats[input.mime];
    if (!format || input.size > format.max * 1024 * 1024)
      return NextResponse.json(
        { error: "Tipo o tamaño no permitido." },
        { status: 400 },
      );
    if (input.step === "sign") {
      const path = `${user.id}/${crypto.randomUUID()}.${format.ext}`;
      rememberSignedUpload(path, input.mime, input.size);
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
      path.split("/").length !== 2 ||
      !path.endsWith(`.${format.ext}`)
    )
      throw new Error("Ruta no válida.");
    const { data: info, error: infoError } = await db.storage
      .from(format.bucket)
      .info(path);
    if (infoError || !info) throw new Error("No se encontró la subida.");
    const storedSize = Number(info.size ?? info.metadata?.size ?? input.size);
    const storedMime = info.contentType || info.metadata?.mimetype || input.mime;
    if (
      !Number.isFinite(storedSize) ||
      storedSize <= 0 ||
      storedSize > format.max * 1024 * 1024 ||
      storedMime !== input.mime
    ) {
      throw new Error(
        "El archivo guardado no coincide con el tipo o tamaño permitido.",
      );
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
        mime_type: input.mime,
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
    return NextResponse.json({ id, url: publicUrl });
  } catch (e) {
    return NextResponse.json(
      {
        error: e instanceof Error ? e.message : "No se pudo subir el archivo.",
      },
      { status: 400 },
    );
  }
}
