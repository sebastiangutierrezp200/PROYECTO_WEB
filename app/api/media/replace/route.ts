import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { saveUploadedBlobAsync } from "@/lib/demo-db";
import { z } from "zod";

export async function POST(request: Request) {
  try {
    const { db } = await requireUser("media", "update");
    const contentType = request.headers.get("content-type") || "";

    // 1. Direct multipart form upload
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const id = formData.get("id") as string | null;
      if (!file || !id) {
        return NextResponse.json({ error: "Datos incompletos." }, { status: 400 });
      }

      const { data: record, error } = await db
        .from("media")
        .select("*")
        .eq("id", id)
        .single();
      if (error || !record) throw new Error("Archivo no encontrado.");

      const [bucket, ...parts] = (record.storage_path || "images/asset").split("/");
      const path = parts.join("/") || `${id}-${file.name}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      const mime = file.type || record.mime_type || "image/jpeg";

      const { url: publicUrl, size: storedSize } = await saveUploadedBlobAsync(
        bucket,
        path,
        buffer,
        mime,
      );

      const { error: saveError } = await db.rpc("cms_write", {
        p_table: "media",
        p_data: { id, file_size: storedSize, url: publicUrl, mime_type: mime },
        p_mode: "save",
      });
      if (saveError) throw saveError;

      revalidatePath("/", "layout");
      revalidatePath("/admin/media");
      return NextResponse.json({ ok: true, url: publicUrl });
    }

    // 2. Legacy JSON flow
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
    const [bucket, ...parts] = record.storage_path.split("/");
    const path = parts.join("/");
    const limit =
      (bucket === "videos" ? 100 : bucket === "images" ? 15 : 25) * 1048576;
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
      size > limit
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
