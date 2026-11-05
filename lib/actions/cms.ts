"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { entities } from "@/lib/registry";
import { validateEntity } from "@/lib/validators";
import { cleanHtml } from "@/lib/utils/sanitize";
import { slugify, str } from "@/lib/utils";
import { z } from "zod";
import { defaultTheme } from "@/lib/demo";
import type { Block, RecordData } from "@/types/cms";
export type ActionResult = { ok: boolean; id?: string; error?: string };
export async function saveEntity(
  key: string,
  input: RecordData,
  mode = "save",
): Promise<ActionResult> {
  try {
    const entity = entities[key];
    if (!entity) throw new Error("Módulo desconocido.");
    const action =
      mode === "delete"
        ? "delete"
        : mode === "save"
          ? input.id
            ? "update"
            : "create"
          : "publish";
    const { db } = await requireUser(entity.category || "content", action);
    let data: Record<string, unknown>;
    if (mode === "delete") data = { id: z.uuid().parse(input.id) };
    else {
      data = validateEntity(key, input);
      if (entity.fields.some((f) => f.key === "slug"))
        data.slug = slugify(str(data.slug) || str(data.title));
      for (const f of entity.fields) {
        if (f.type === "rich") data[f.key] = cleanHtml(str(data[f.key]));
        if (
          ["date", "datetime", "relation"].includes(f.type || "") &&
          data[f.key] === ""
        )
          data[f.key] = null;
      }
      if (key === "pages")
        data.sections = (data.sections as Block[]).map((b) => ({
          ...b,
          content: {
            ...b.content,
            ...(b.content.body ? { body: cleanHtml(b.content.body) } : {}),
            ...(b.content.html ? { html: cleanHtml(b.content.html) } : {}),
            ...(b.content.body_en
              ? { body_en: cleanHtml(b.content.body_en) }
              : {}),
            ...(b.content.html_en
              ? { html_en: cleanHtml(b.content.html_en) }
              : {}),
          },
        }));
      if (entity.readOnly) {
        const allowed =
          key === "users"
            ? ["id", "display_name", "avatar_url", "role"]
            : ["id", "status"];
        data = Object.fromEntries(
          Object.entries(data).filter(([k]) => allowed.includes(k)),
        );
      }
      if (data.scheduled_at === "") data.scheduled_at = null;
      if (key === "navigation" && data.id && data.parent_id === data.id)
        throw new Error("Un enlace no puede ser su propio enlace superior.");
      if (key === "gallery_items") {
        const { data: media } = await db
          .from("media")
          .select("mime_type")
          .eq("id", str(data.media_id))
          .maybeSingle();
        if (!media?.mime_type?.startsWith("image/"))
          throw new Error("Selecciona una imagen para la galería.");
      }
      if (
        key === "events" &&
        ["publish", "schedule"].includes(mode) &&
        (!data.start_at || !data.venue)
      )
        throw new Error(
          "Indica la fecha y el escenario antes de publicar el concierto.",
        );
      if (
        key === "events" &&
        data.start_at &&
        data.end_at &&
        new Date(str(data.end_at)) <= new Date(str(data.start_at))
      )
        throw new Error("La fecha final debe ser posterior al inicio.");
    }
    const { data: id, error } = await db.rpc("cms_write", {
      p_table: entity.table,
      p_data: data,
      p_mode: mode,
    });
    if (error) throw new Error(error.message);
    revalidatePath("/", "layout");
    return { ok: true, id: id as string };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo guardar.",
    };
  }
}
export async function restoreRevision(
  revisionId: string,
): Promise<ActionResult> {
  try {
    const { db } = await requireUser("content", "update");
    const { data, error } = await db
      .from("page_revisions")
      .select("*")
      .eq("id", z.uuid().parse(revisionId))
      .single();
    if (error || !data) throw new Error("Revisión no encontrada.");
    return saveEntity("pages", { ...data.snapshot, id: data.page_id }, "save");
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo restaurar.",
    };
  }
}
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export async function saveTheme(input: RecordData): Promise<ActionResult> {
  try {
    const { db } = await requireUser("appearance", "update");
    const tokens = z
      .object({
        primary: color,
        secondary: color,
        background: color,
        light: color,
        accent: color,
        heading_font: z.enum([
          "Apfel Grotezk",
          "Inter",
          "Arial",
          "Georgia",
          "Verdana",
          "Trebuchet MS",
        ]),
        body_font: z.enum([
          "Apfel Grotezk",
          "Inter",
          "Arial",
          "Georgia",
          "Verdana",
          "Trebuchet MS",
        ]),
        display_mode: z.enum(["dark", "light"]),
        sidebar_image: z.string().max(2048),
        sidebar_image_alt: z.string().max(300),
        sidebar_badge: z.string().max(80),
        sidebar_eyebrow: z.string().max(100),
        sidebar_description: z.string().max(500),
        sidebar_cta_label: z.string().max(80),
        sidebar_cta_url: z.string().max(2048),
        sidebar_secondary_label: z.string().max(80),
        sidebar_secondary_url: z.string().max(2048),
        sidebar_badge_en: z.string().max(80).optional(),
        sidebar_eyebrow_en: z.string().max(100).optional(),
        sidebar_description_en: z.string().max(500).optional(),
        sidebar_cta_label_en: z.string().max(80).optional(),
        sidebar_secondary_label_en: z.string().max(80).optional(),
        footer_text_en: z.string().max(500).optional(),
        base_size: z.number().min(16).max(24),
        radius: z.number().min(0).max(40),
        spacing: z.number().min(32).max(160),
        logo: z.string().max(2048),
        alternate_logo: z.string().max(2048),
        favicon: z.string().max(2048),
        animations: z.boolean(),
        smooth_scroll: z.boolean(),
        cursor: z.boolean(),
        loader: z.boolean(),
        header_sticky: z.boolean(),
        footer_text: z.string().max(500),
        button_style: z.enum(["solid", "outline"]),
        hero_video: z.string().max(2048),
        hero_mobile_video: z.string().max(2048),
        hero_poster: z.string().max(2048),
        hero_overlay: z.number().min(0).max(1),
        background_style: z.enum(["gradient", "solid", "image", "video"]),
      })
      .parse({ ...defaultTheme, ...input });
    const { data: current } = await db
      .from("theme_settings")
      .select("id")
      .eq("is_active", true)
      .maybeSingle();
    const { data: id, error } = await db.rpc("cms_write", {
      p_table: "theme_settings",
      p_data: {
        ...(current ? { id: current.id } : {}),
        name: "LEYMAR",
        tokens,
        is_active: true,
      },
      p_mode: "save",
    });
    if (error) throw error;
    revalidatePath("/", "layout");
    return { ok: true, id };
  } catch (e) {
    return {
      ok: false,
      error:
        e instanceof Error ? e.message : "No se pudo guardar la apariencia.",
    };
  }
}
export async function saveSettings(input: RecordData): Promise<ActionResult> {
  try {
    const { db } = await requireUser("settings", "update");
    const data = z
      .record(z.string().max(60), z.union([z.string().max(5000), z.boolean()]))
      .parse(input);
    const { data: row } = await db
      .from("site_settings")
      .select("id")
      .eq("key", "general")
      .maybeSingle();
    const { error } = await db.rpc("cms_write", {
      p_table: "site_settings",
      p_data: {
        ...(row ? { id: row.id } : {}),
        key: "general",
        value: data,
        is_public: true,
      },
      p_mode: "save",
    });
    if (error) throw error;
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo guardar.",
    };
  }
}
