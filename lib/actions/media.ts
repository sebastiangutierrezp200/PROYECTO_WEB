"use server";
import { requireUser } from "@/lib/auth";
import { z } from "zod";
import {
  unpublishMediaFromGalleryInternal,
  revalidateAllPublicPaths,
  type ActionResult,
} from "./cms";

export async function deleteMedia(id: string): Promise<ActionResult> {
  try {
    const { db } = await requireUser("media", "delete");
    const cleanId = z.string().min(1).parse(id);

    const { data, error } = await db
      .from("media")
      .select("*")
      .eq("id", cleanId)
      .maybeSingle();

    if (error || !data) {
      throw new Error("Archivo no encontrado o ya eliminado.");
    }

    // 1. Unpublish from all galleries, videos, and music automatically
    await unpublishMediaFromGalleryInternal(db, cleanId);

    // 2. Delete media record from database
    const { error: deleteError } = await db.rpc("cms_write", {
      p_table: "media",
      p_data: { id: cleanId },
      p_mode: "delete",
    });

    if (deleteError) {
      throw new Error(
        deleteError.message || "No se pudo eliminar el registro de multimedia."
      );
    }

    // 3. Remove physical storage / blob
    if (data.storage_path) {
      const [bucket, ...pathParts] = data.storage_path.split("/");
      try {
        await db.storage
          .from(bucket || "images")
          .remove([pathParts.join("/")]);
      } catch {
        // Storage cleanup non-blocking
      }
    }

    // 4. Invalidate and revalidate all public and admin caches in real-time
    revalidateAllPublicPaths();

    return { ok: true, id: cleanId };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo eliminar el archivo.",
    };
  }
}
