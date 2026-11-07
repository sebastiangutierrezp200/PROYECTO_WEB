import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { rememberSignedUpload } from "@/lib/demo-db";
import { z } from "zod";
const formats: Record<string, { bucket: string; ext: string; max: number }> = {
  "image/jpeg": { bucket: "images", ext: "jpg", max: 10 },
  "image/png": { bucket: "images", ext: "png", max: 10 },
  "image/webp": { bucket: "images", ext: "webp", max: 10 },
  "image/avif": { bucket: "images", ext: "avif", max: 10 },
  "image/gif": { bucket: "images", ext: "gif", max: 10 },
  "video/mp4": { bucket: "videos", ext: "mp4", max: 100 },
  "video/webm": { bucket: "videos", ext: "webm", max: 100 },
  "audio/mpeg": { bucket: "audio", ext: "mp3", max: 20 },
  "audio/wav": { bucket: "audio", ext: "wav", max: 20 },
  "audio/ogg": { bucket: "audio", ext: "ogg", max: 20 },
  "application/pdf": { bucket: "documents", ext: "pdf", max: 20 },
};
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
    const storedSize = Number(info.size ?? info.metadata?.size);
    const storedMime = info.contentType || info.metadata?.mimetype;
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
    const { data: id, error } = await db.rpc("cms_write", {
      p_table: "media",
      p_mode: "save",
      p_data: {
        file_name: path.split("/").pop(),
        original_name: input.name,
        mime_type: input.mime,
        url: publicUrl,
        storage_path: `${format.bucket}/${path}`,
        title: input.name,
        alt_text: "",
        file_size: storedSize,
      },
    });
    if (error) throw error;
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
