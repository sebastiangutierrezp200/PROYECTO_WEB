"use server";
import { requireUser } from "@/lib/auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "./cms";
export async function deleteMedia(id: string): Promise<ActionResult> {
  try {
    const { db } = await requireUser("media", "delete");
    const { data, error } = await db
      .from("media")
      .select("*")
      .eq("id", z.string().min(1).parse(id))
      .single();
    if (error || !data) throw new Error("Archivo no encontrado.");
    const { data: publicData, error: publicError } =
      await db.rpc("public_content");
    if (publicError) throw publicError;
    if (JSON.stringify(publicData).includes(data.url))
      throw new Error(
        "Este archivo se usa en el contenido publicado. Reemplázalo o retíralo de esas páginas antes de eliminarlo.",
      );
    const { error: deleteError } = await db.rpc("cms_write", {
      p_table: "media",
      p_data: { id },
      p_mode: "delete",
    });
    if (deleteError)
      throw new Error(
        "No se pudo eliminar. Comprueba si pertenece a una galería.",
      );
    const [bucket, ...path] = data.storage_path.split("/");
    const { error: storageError } = await db.storage
      .from(bucket)
      .remove([path.join("/")]);
    revalidatePath("/admin/media");
    if (storageError)
      throw new Error(
        "Registro eliminado; el archivo sigue en Storage y requiere limpieza desde Supabase.",
      );
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo eliminar.",
    };
  }
}
