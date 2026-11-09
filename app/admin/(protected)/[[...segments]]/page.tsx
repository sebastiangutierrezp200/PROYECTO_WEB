import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { entities } from "@/lib/registry";
import { Dashboard } from "@/components/admin/dashboard";
import { Collection } from "@/components/admin/collection";
import { EntityEditor } from "@/components/admin/entity-editor";
import { SettingsEditor } from "@/components/admin/appearance";
import { MediaLibrary } from "@/components/admin/media-library";
import { defaultTheme, demoData } from "@/lib/demo";
import type { RecordData } from "@/types/cms";
export default async function AdminPage({
  params,
}: {
  params: Promise<{ segments?: string[] }>;
}) {
  const { segments = [] } = await params;
  const [key, id] = segments;
  const { db, role } = await requireUser();
  if (segments.length > 2) notFound();
  if (!key) return <Dashboard />;
  if (key === "home") {
    const { data } = await db
      .from("pages")
      .select("id")
      .eq("slug", "inicio")
      .maybeSingle();
    redirect(data ? `/admin/pages/${data.id}` : "/admin/pages/new");
  }
  if (key === "seo") {
    const { data } = await db
      .from("pages")
      .select("id,title,seo_title,seo_description");
    return (
      <>
        <div className="admin-heading">
          <div>
            <p className="eyebrow">VISIBILIDAD</p>
            <h1>SEO</h1>
            <p>
              Edita títulos, descripciones e imágenes al compartir de cada
              página.
            </p>
          </div>
          <Link className="button" href="/admin/redirects">
            Redirecciones
          </Link>
        </div>
        <div className="admin-card">
          {data?.map((p) => (
            <Link
              className="dashboard-item"
              key={p.id}
              href={`/admin/pages/${p.id}`}
            >
              <strong>{p.title}</strong>
              <span>{p.seo_title || "Sin título SEO"}</span>
              <small>{p.seo_description}</small>
            </Link>
          ))}
        </div>
        <p>
          Los lanzamientos y conciertos tienen campos SEO en sus propios
          editores.
        </p>
      </>
    );
  }
  if (["appearance", "settings"].includes(key)) {
    await requireUser(key, "read");
    const [{ data: media }, { data: rows }] = await Promise.all([
      db.from("media").select("*").order("created_at", { ascending: false }),
      db
        .from(key === "appearance" ? "theme_settings" : "site_settings")
        .select("*"),
    ]);
    const defaultSiteSettings =
      (demoData.site_settings?.[0]?.value as RecordData) || {};
    const initial =
      key === "appearance"
        ? { ...defaultTheme, ...rows?.find((r) => r.is_active)?.tokens }
        : {
            ...defaultSiteSettings,
            ...(rows?.find((r) => r.key === "general")?.value || {}),
          };
    return (
      <SettingsEditor
        kind={key as "appearance" | "settings"}
        initial={initial}
        options={{ media: media || [] }}
      />
    );
  }
  const entity = entities[key];
  if (!entity) notFound();
  await requireUser(entity.category || "content", "read");
  if (!id) {
    const { data, error } = await db
      .from(entity.table)
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    if (key === "media") {
      const [{ data: galleryItems }, { data: pubVideos }, { data: pubTracks }] =
        await Promise.all([
          db.from("gallery_items").select("media_id, gallery_id"),
          db.from("videos").select("video_url, status"),
          db.from("tracks").select("audio_preview_url, status"),
        ]);
      const pubVidUrls = new Set(
        (pubVideos || [])
          .filter((v) => v.status === "published")
          .map((v) => String(v.video_url)),
      );
      const pubTrackUrls = new Set(
        (pubTracks || [])
          .filter((t) => t.status !== "draft" && t.status !== "archived")
          .map((t) => String(t.audio_preview_url)),
      );
      const inGallerySet = new Set<string>(
        (galleryItems || []).map((gi) => String(gi.media_id)),
      );
      for (const m of data || []) {
        if (
          pubVidUrls.has(String(m.url)) ||
          pubTrackUrls.has(String(m.url))
        ) {
          inGallerySet.add(String(m.id));
        }
      }
      return (
        <MediaLibrary
          records={data || []}
          inGalleryMediaIds={[...inGallerySet]}
        />
      );
    }
    return <Collection entityKey={key} records={data || []} role={role} />;
  }
  let initial: RecordData = {};
  if (id === "new") {
    if (entity.readOnly || key === "media") notFound();
    await requireUser(entity.category || "content", "create");
    for (const f of entity.fields)
      initial[f.key] =
        f.type === "boolean"
          ? f.key === "enabled"
          : f.type === "number"
            ? 0
            : f.type === "select"
              ? f.options?.[0] || ""
              : "";
    if (key === "pages") initial.sections = [];
  } else {
    const { data, error } = await db
      .from(entity.table)
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) notFound();
    initial = data;

    if (key === "media") {
      const { data: gi } = await db
        .from("gallery_items")
        .select("gallery_id, galleries(id, title, slug, cover_url)")
        .eq("media_id", id)
        .maybeSingle();
      if (gi) {
        initial.in_gallery = true;
        initial.gallery_info = gi.galleries;
      } else if (String(initial.mime_type || "").startsWith("video/")) {
        const { data: vid } = await db
          .from("videos")
          .select("id, status")
          .eq("video_url", String(initial.url))
          .maybeSingle();
        initial.in_gallery = Boolean(vid && vid.status === "published");
      } else if (String(initial.mime_type || "").startsWith("audio/")) {
        const { data: trk } = await db
          .from("tracks")
          .select("id, status")
          .eq("audio_preview_url", String(initial.url))
          .maybeSingle();
        initial.in_gallery = Boolean(trk && trk.status !== "draft");
      } else {
        initial.in_gallery = false;
      }
    }
  }
  const options: Record<string, RecordData[]> = {};
  const sources = new Set([
    "media",
    ...(key === "pages" ? ["testimonials"] : []),
    ...entity.fields.filter((f) => f.relation).map((f) => f.relation!),
  ]);
  await Promise.all(
    [...sources].map(async (s) => {
      const { data } = await db.from(entities[s].table).select("*");
      options[s] = data || [];
    }),
  );
  if (id === "new") {
    if (key === "tracks" && !initial.release_id && options.music?.[0]?.id) {
      initial.release_id = options.music[0].id;
      initial.track_number = 1;
    }
    if (
      key === "gallery_items" &&
      !initial.gallery_id &&
      options.galleries?.[0]?.id
    ) {
      initial.gallery_id = options.galleries[0].id;
      initial.position = 1;
    }
    if (key === "navigation" && !initial.menu_id && options.menus?.[0]?.id) {
      initial.menu_id = options.menus[0].id;
    }
    if (key === "events") {
      initial.start_at = new Date(Date.now() + 7 * 86400_000).toISOString();
      initial.country = "Colombia";
      initial.venue = "Escenario Principal";
    }
  }
  let revisions: RecordData[] = [];
  if (key === "pages" && id !== "new") {
    const { data } = await db
      .from("page_revisions")
      .select("*")
      .eq("page_id", id)
      .order("created_at", { ascending: false })
      .limit(30);
    revisions = data || [];
  }
  return (
    <EntityEditor
      key={`${key}-${id}`}
      entityKey={key}
      initial={initial}
      options={options}
      role={role}
      revisions={revisions}
    />
  );
}
