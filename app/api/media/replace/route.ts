import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { z } from "zod";
export async function POST(request: Request) {
  try {
    const { db } = await requireUser("media", "update");
    const input = z
      .object({
        id: z.string().min(1),
        step: z.enum(["sign", "complete"]),
        mime: z.string(),
        size: z.number().positive(),
      })
      .parse(await request.json());
    const { data: record, error } = await db
      .from("media")
      .select("*")
      .eq("id", input.id)
      .single();
    if (error || !record) throw new Error("Archivo no encontrado.");
    if (record.mime_type !== input.mime)
      throw new Error(
        "El reemplazo debe tener el mismo formato que el archivo original.",
      );
    const [bucket, ...parts] = record.storage_path.split("/");
    const path = parts.join("/");
    const limit =
      (bucket === "videos" ? 100 : bucket === "images" ? 10 : 20) * 1048576;
    if (input.size > limit)
      throw new Error("El archivo supera el tamaño permitido.");
    if (input.step === "sign") {
      const { data, error } = await db.storage
        .from(bucket)
        .createSignedUploadUrl(path, { upsert: true });
      if (error) throw error;
      return NextResponse.json({ bucket, path, token: data.token });
    }
    const { data: info, error: infoError } = await db.storage
      .from(bucket)
      .info(path);
    const size = Number(info?.size ?? info?.metadata?.size);
    if (
      infoError ||
      !info ||
      size <= 0 ||
      size > limit ||
      (info.contentType || info.metadata?.mimetype) !== input.mime
    )
      throw new Error("No se pudo verificar el reemplazo.");
    const { error: saveError } = await db.rpc("cms_write", {
      p_table: "media",
      p_data: { id: input.id, file_size: size },
      p_mode: "save",
    });
    if (saveError) throw saveError;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error ? e.message : "No se pudo reemplazar el archivo.",
      },
      { status: 400 },
    );
  }
}
