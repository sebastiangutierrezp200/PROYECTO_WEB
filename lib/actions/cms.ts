"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireUser } from "@/lib/auth";
import { invalidateSyncCache } from "@/lib/demo-db";
import { entities } from "@/lib/registry";
import { validateEntity } from "@/lib/validators";
import { cleanHtml } from "@/lib/utils/sanitize";
import { slugify, str } from "@/lib/utils";
import { z } from "zod";
import { defaultTheme } from "@/lib/demo";
import type { Block, RecordData } from "@/types/cms";

export type ActionResult = { ok: boolean; id?: string; error?: string };

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

export async function revalidateAllPublicPaths() {
  invalidateSyncCache();
  revalidateTag("cms-store", { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/musica");
  revalidatePath("/videos");
  revalidatePath("/galeria");
  revalidatePath("/conciertos");
  revalidatePath("/leymar");
  revalidatePath("/prensa");
  revalidatePath("/contacto");
  revalidatePath("/admin", "layout");
}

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
    if (mode === "delete") {
      data = { id: z.string().min(1).parse(input.id) };
    } else {
      data = validateEntity(key, input);
      if (entity.fields.some((f) => f.key === "slug")) {
        data.slug =
          slugify(str(data.slug) || str(data.title)) ||
          `${key}-${Date.now().toString(36)}`;
      }
      for (const f of entity.fields) {
        if (f.type === "rich") data[f.key] = cleanHtml(str(data[f.key]));
        if (
          ["date", "datetime", "relation"].includes(f.type || "") &&
          data[f.key] === ""
        )
          data[f.key] = null;
      }

      // Auto-populate defaults for relations and smart fields so publishing never fails
      if (key === "tracks") {
        if (!data.release_id) {
          const { data: firstRel } = await db
            .from("releases")
            .select("id")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (firstRel?.id) {
            data.release_id = firstRel.id;
          } else {
            const { data: newRelId } = await db.rpc("cms_write", {
              p_table: "releases",
              p_mode: "publish",
              p_data: {
                title: str(data.title || "Sencillo Oficial"),
                slug: slugify(str(data.title || "sencillo-oficial")),
                release_type: "single",
                cover_url:
                  "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
                featured: true,
              },
            });
            data.release_id = newRelId;
          }
        }
        if (!data.track_number) data.track_number = 1;
      }

      if (key === "videos") {
        const ytId = extractYouTubeId(str(data.video_url || data.embed_url));
        if (ytId) {
          data.platform = "youtube";
          if (!data.embed_url)
            data.embed_url = `https://www.youtube.com/embed/${ytId}`;
          if (!data.thumbnail_url)
            data.thumbnail_url = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
        } else if (!data.platform) {
          data.platform = "file";
        }
      }

      if (key === "navigation" && !data.menu_id) {
        const { data: firstMenu } = await db
          .from("navigation_menus")
          .select("id")
          .limit(1)
          .maybeSingle();
        data.menu_id =
          firstMenu?.id || "60000000-0000-4000-8000-000000000001";
      }

      if (key === "gallery_items" && !data.gallery_id) {
        const { data: firstGal } = await db
          .from("galleries")
          .select("id")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        data.gallery_id =
          firstGal?.id || "40000000-0000-4000-8000-000000000001";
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
      if (key === "events" && ["publish", "schedule"].includes(mode)) {
        if (!data.start_at) {
          data.start_at = new Date(Date.now() + 7 * 86400_000).toISOString();
        }
        if (!data.venue) {
          data.venue = "Escenario Principal";
        }
      }
      if (
        key === "events" &&
        data.start_at &&
        data.end_at &&
        new Date(str(data.end_at)) <= new Date(str(data.start_at))
      )
        throw new Error("La fecha final debe ser posterior al inicio.");
    }

    if (key === "media" && mode === "delete" && data.id) {
      await unpublishMediaFromGalleryInternal(db, str(data.id));
    }

    const dbMode = key === "media" && mode === "publish" ? "save" : mode;
    const { data: id, error } = await db.rpc("cms_write", {
      p_table: entity.table,
      p_data: data,
      p_mode: dbMode,
    });
    if (error) throw new Error(error.message);

    // If a track was saved/published, ensure its parent release is published so it appears on the web
    if (key === "tracks" && mode !== "delete" && data.release_id) {
      const { data: rel } = await db
        .from("releases")
        .select("*")
        .eq("id", str(data.release_id))
        .maybeSingle();
      if (rel && (mode === "publish" || rel.status === "published")) {
        await db.rpc("cms_write", {
          p_table: "releases",
          p_data: { ...rel, status: "published" },
          p_mode: "publish",
        });
      }
    }

    const targetMediaId = (data.id || id || input.id) as string;
    if (key === "media" && targetMediaId && mode !== "delete") {
      if (mode === "publish" || input.in_gallery === true) {
        await publishMediaToGalleryInternal(db, targetMediaId, {
          caption: str(data.caption || data.title),
        });
      } else if (mode === "unpublish" || input.in_gallery === false) {
        await unpublishMediaFromGalleryInternal(db, targetMediaId);
      }
    }

    await revalidateAllPublicPaths();
    return { ok: true, id: id as string };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo guardar.",
    };
  }
}

// Helper to publish an image, video, or audio media directly to the official website
export async function publishMediaToGalleryInternal(
  db: any,
  mediaId: string,
  options?: { galleryId?: string; caption?: string; asCover?: boolean },
) {
  const { data: media, error: mediaErr } = await db
    .from("media")
    .select("*")
    .eq("id", mediaId)
    .single();
  if (mediaErr || !media) throw new Error("Archivo multimedia no encontrado.");

  if (media.mime_type?.startsWith("video/")) {
    const { data: existingVid } = await db
      .from("videos")
      .select("*")
      .eq("video_url", media.url)
      .maybeSingle();

    const vidTitle = str(media.title || media.original_name || "Video Oficial");
    const vidSlug =
      existingVid?.slug || `${slugify(vidTitle)}-${str(media.id).slice(0, 6)}`;
    const vidDesc = options?.caption || str(media.caption || "");

    const { data: vidId, error: vidErr } = await db.rpc("cms_write", {
      p_table: "videos",
      p_mode: "publish",
      p_data: {
        ...(existingVid?.id ? { id: existingVid.id } : {}),
        title: vidTitle,
        slug: vidSlug,
        description: vidDesc,
        platform: "file",
        video_url: media.url,
        thumbnail_url:
          existingVid?.thumbnail_url ||
          "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.54%20PM.jpeg",
        featured: existingVid?.featured ?? true,
      },
    });
    if (vidErr) throw new Error(vidErr.message);
    revalidateAllPublicPaths();
    return { id: vidId, slug: vidSlug, title: vidTitle };
  }

  if (media.mime_type?.startsWith("audio/")) {
    const trackTitle = str(
      media.title || media.original_name || "Canción Oficial",
    ).replace(/\.[^.]+$/, "");
    const { data: firstRel } = await db
      .from("releases")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    let releaseId = firstRel?.id;
    if (!releaseId) {
      const { data: newRelId } = await db.rpc("cms_write", {
        p_table: "releases",
        p_mode: "publish",
        p_data: {
          title: trackTitle,
          slug: `${slugify(trackTitle)}-${str(media.id).slice(0, 6)}`,
          release_type: "single",
          cover_url:
            "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
          featured: true,
        },
      });
      releaseId = newRelId;
    }

    const { data: existingTrack } = await db
      .from("tracks")
      .select("*")
      .eq("audio_preview_url", media.url)
      .maybeSingle();

    const { data: trkId, error: trkErr } = await db.rpc("cms_write", {
      p_table: "tracks",
      p_mode: "publish",
      p_data: {
        ...(existingTrack?.id ? { id: existingTrack.id } : {}),
        title: trackTitle,
        release_id: releaseId,
        track_number: existingTrack?.track_number || 1,
        duration: existingTrack?.duration || "3:15",
        audio_preview_url: media.url,
      },
    });
    if (trkErr) throw new Error(trkErr.message);
    revalidateAllPublicPaths();
    return { id: trkId, slug: "musica", title: trackTitle };
  }

  if (!media.mime_type?.startsWith("image/")) {
    throw new Error(
      "Solo las fotografías, imágenes, audios o videos pueden publicarse directamente en la web.",
    );
  }

  let targetGallery: any = null;
  if (options?.galleryId) {
    const { data: g } = await db
      .from("galleries")
      .select("*")
      .eq("id", options.galleryId)
      .maybeSingle();
    targetGallery = g;
  }
  if (!targetGallery) {
    const { data: g } = await db
      .from("galleries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    targetGallery = g;
  }

  if (!targetGallery) {
    const { data: newId, error: createErr } = await db.rpc("cms_write", {
      p_table: "galleries",
      p_mode: "publish",
      p_data: {
        title: "Historias en imágenes",
        slug: "galeria-oficial",
        description: "<p>Galería oficial de fotografías de LEYMAR.</p>",
        cover_url: media.url,
      },
    });
    if (createErr) throw new Error(createErr.message);
    const { data: created } = await db
      .from("galleries")
      .select("*")
      .eq("id", newId)
      .single();
    targetGallery = created;
  }

  const { data: existingItem } = await db
    .from("gallery_items")
    .select("id")
    .eq("gallery_id", targetGallery.id)
    .eq("media_id", media.id)
    .maybeSingle();

  if (!existingItem) {
    const { data: minPosRow } = await db
      .from("gallery_items")
      .select("position")
      .eq("gallery_id", targetGallery.id)
      .order("position", { ascending: true })
      .limit(1)
      .maybeSingle();

    const currentMin = Number(minPosRow?.position ?? 1);
    const topPos = currentMin <= 0 ? currentMin - 1 : 0;

    const { error: itemErr } = await db.rpc("cms_write", {
      p_table: "gallery_items",
      p_mode: "save",
      p_data: {
        gallery_id: targetGallery.id,
        media_id: media.id,
        position: topPos,
        caption: options?.caption || media.caption || media.title || "",
      },
    });
    if (itemErr) throw new Error(itemErr.message);
  }

  // Mark media record itself as in_gallery = true and published
  await db.rpc("cms_write", {
    p_table: "media",
    p_mode: "save",
    p_data: {
      id: media.id,
      in_gallery: true,
      status: "published",
    },
  });

  const newCover = media.url || targetGallery.cover_url;

  const { error: pubErr } = await db.rpc("cms_write", {
    p_table: "galleries",
    p_mode: "publish",
    p_data: {
      id: targetGallery.id,
      title: targetGallery.title,
      slug: targetGallery.slug,
      description: targetGallery.description,
      cover_url: newCover,
      event_date: targetGallery.event_date,
      seo_title: targetGallery.seo_title,
      seo_description: targetGallery.seo_description,
    },
  });
  if (pubErr) throw new Error(pubErr.message);

  revalidateAllPublicPaths();
  return {
    id: targetGallery.id,
    slug: targetGallery.slug,
    title: targetGallery.title,
  };
}

// Helper to unpublish an image, video, or audio from the public site
export async function unpublishMediaFromGalleryInternal(
  db: any,
  mediaId: string,
  galleryId?: string,
) {
  const { data: mediaRow } = await db
    .from("media")
    .select("url, mime_type")
    .eq("id", mediaId)
    .maybeSingle();

  if (mediaRow?.mime_type?.startsWith("video/") && mediaRow.url) {
    const { data: vids } = await db
      .from("videos")
      .select("id")
      .eq("video_url", mediaRow.url);
    for (const v of vids || []) {
      await db.rpc("cms_write", {
        p_table: "videos",
        p_mode: "unpublish",
        p_data: { id: v.id },
      });
    }
    revalidateAllPublicPaths();
    return;
  }

  if (mediaRow?.mime_type?.startsWith("audio/") && mediaRow.url) {
    const { data: trks } = await db
      .from("tracks")
      .select("id")
      .eq("audio_preview_url", mediaRow.url);
    for (const t of trks || []) {
      await db.rpc("cms_write", {
        p_table: "tracks",
        p_mode: "unpublish",
        p_data: { id: t.id },
      });
    }
    revalidateAllPublicPaths();
    return;
  }

  let query = db
    .from("gallery_items")
    .select("id, gallery_id")
    .eq("media_id", mediaId);
  if (galleryId) query = query.eq("gallery_id", galleryId);
  const { data: items } = await query;

  if (items && items.length > 0) {
    const galleryIds = new Set<string>();
    for (const item of items) {
      galleryIds.add(item.gallery_id);
      await db.rpc("cms_write", {
        p_table: "gallery_items",
        p_mode: "delete",
        p_data: { id: item.id },
      });
    }

    for (const gId of galleryIds) {
      const { data: g } = await db
        .from("galleries")
        .select("*")
        .eq("id", gId)
        .maybeSingle();
      if (g) {
        let cover = g.cover_url;
        const { data: remaining } = await db
          .from("gallery_items")
          .select("media(url)")
          .eq("gallery_id", gId)
          .order("position")
          .limit(1)
          .maybeSingle();
        if (remaining?.media?.url) {
          cover = remaining.media.url;
        } else {
          const { data: media } = await db
            .from("media")
            .select("url")
            .eq("id", mediaId)
            .maybeSingle();
          if (media?.url === g.cover_url) cover = null;
        }

        await db.rpc("cms_write", {
          p_table: "galleries",
          p_mode: "publish",
          p_data: {
            id: g.id,
            title: g.title,
            slug: g.slug,
            description: g.description,
            cover_url: cover,
            event_date: g.event_date,
            seo_title: g.seo_title,
            seo_description: g.seo_description,
          },
        });
      }
    }
  }

  // Update media record in_gallery status
  await db.rpc("cms_write", {
    p_table: "media",
    p_mode: "save",
    p_data: {
      id: mediaId,
      in_gallery: false,
    },
  });

  revalidateAllPublicPaths();
}

export async function publishMediaToGallery(
  mediaId: string,
  options?: { galleryId?: string; caption?: string; asCover?: boolean },
): Promise<ActionResult & { gallerySlug?: string; galleryTitle?: string }> {
  try {
    const { db } = await requireUser("media", "update");
    const result = await publishMediaToGalleryInternal(db, mediaId, options);
    revalidateAllPublicPaths();
    return {
      ok: true,
      id: mediaId,
      gallerySlug: result.slug,
      galleryTitle: result.title,
    };
  } catch (e) {
    return {
      ok: false,
      error:
        e instanceof Error
          ? e.message
          : "No se pudo publicar en la galería.",
    };
  }
}

export async function unpublishMediaFromGallery(
  mediaId: string,
  galleryId?: string,
): Promise<ActionResult> {
  try {
    const { db } = await requireUser("media", "update");
    await unpublishMediaFromGalleryInternal(db, mediaId, galleryId);
    revalidateAllPublicPaths();
    return { ok: true, id: mediaId };
  } catch (e) {
    return {
      ok: false,
      error:
        e instanceof Error
          ? e.message
          : "No se pudo retirar de la galería.",
    };
  }
}

export async function getMediaGalleryStatus(mediaId: string): Promise<{
  isPublished: boolean;
  galleryId?: string;
  galleryTitle?: string;
  gallerySlug?: string;
  isCover?: boolean;
}> {
  try {
    const { db } = await requireUser("media", "read");
    const { data: item } = await db
      .from("gallery_items")
      .select("gallery_id, galleries(id, title, slug, cover_url)")
      .eq("media_id", mediaId)
      .maybeSingle();

    if (!item || !item.galleries) {
      return { isPublished: false };
    }

    const gal = item.galleries as unknown as {
      id: string;
      title: string;
      slug: string;
      cover_url: string | null;
    };
    const { data: media } = await db
      .from("media")
      .select("url")
      .eq("id", mediaId)
      .maybeSingle();

    return {
      isPublished: true,
      galleryId: gal.id,
      galleryTitle: gal.title,
      gallerySlug: gal.slug,
      isCover: Boolean(media?.url && gal.cover_url === media.url),
    };
  } catch {
    return { isPublished: false };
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
      .eq("id", z.string().min(1).parse(revisionId))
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
    revalidateAllPublicPaths();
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
    revalidateAllPublicPaths();
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo guardar.",
    };
  }
}
