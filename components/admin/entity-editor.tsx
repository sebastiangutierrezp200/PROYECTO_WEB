"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Save,
  Globe,
  Copy,
  Monitor,
  Tablet,
  Smartphone,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  Clock,
  Play,
  Music,
  Video,
  Eye,
  History,
  Calendar,
  MapPin,
  Sliders,
  Languages,
  Headphones,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldControl } from "./fields";
import { BlockEditor } from "@/components/editor/block-editor";
import { entities } from "@/lib/registry";
import { saveEntity, restoreRevision } from "@/lib/actions/cms";
import { can } from "@/lib/permissions";
import { str, formatDate, safeUrl } from "@/lib/utils";
import type { Block, Field, RecordData, Role } from "@/types/cms";
import { MediaActions } from "./media-actions";

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

const STREAMING_KEYS = new Set([
  "spotify_url",
  "apple_music_url",
  "youtube_url",
  "deezer_url",
  "amazon_music_url",
  "external_url",
]);

const ADVANCED_KEYS = new Set([
  "slug",
  "seo_title",
  "seo_description",
  "og_image",
  "position",
  "latitude",
  "longitude",
  "embed_url",
  "end_at",
  "address",
  "ticket_label",
  "template",
]);

const PUBLIC_SECTION_LINKS: Record<string, { href: string; label: string }> = {
  music: { href: "/musica", label: "Ver sección Música" },
  tracks: { href: "/musica", label: "Ver sección Música" },
  videos: { href: "/videos", label: "Ver sección Videos" },
  events: { href: "/conciertos", label: "Ver sección Conciertos" },
  galleries: { href: "/galeria", label: "Ver Galería Oficial" },
  media: { href: "/galeria", label: "Ver Galería Oficial" },
  press: { href: "/prensa", label: "Ver sección Prensa" },
};

export function EntityEditor({
  entityKey,
  initial,
  options,
  role,
  revisions = [],
}: {
  entityKey: string;
  initial: RecordData;
  options: Record<string, RecordData[]>;
  role: Role;
  revisions?: RecordData[];
}) {
  const entity = entities[entityKey];
  const router = useRouter();
  const [data, setData] = useState<RecordData>(initial);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{
    text: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [width, setWidth] = useState("100%");
  const [preview, setPreview] = useState(false);
  const [revision, setRevision] = useState(0);
  const latest = useRef(data);
  const dirty = useRef(false);
  const saving = useRef(false);
  const [hasChanges, setHasChanges] = useState(false);

  const showToast = (
    text: string,
    type: "success" | "error" | "info" = "success",
  ) => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const change = (next: RecordData) => {
    // Smart auto-fill for YouTube videos so user only pastes 1 link
    if (entityKey === "videos" && next.video_url !== latest.current.video_url) {
      const ytId = extractYouTubeId(str(next.video_url));
      if (ytId) {
        next = {
          ...next,
          platform: "youtube",
          embed_url: `https://www.youtube.com/embed/${ytId}`,
          thumbnail_url:
            next.thumbnail_url ||
            `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        };
      } else if (
        str(next.video_url).startsWith("http") &&
        (str(next.video_url).endsWith(".mp4") ||
          str(next.video_url).endsWith(".webm") ||
          str(next.video_url).includes("/storage/v1/object/public/"))
      ) {
        next = {
          ...next,
          platform: "file",
        };
      }
    }

    latest.current = next;
    setData(next);
    dirty.current = true;
    setHasChanges(true);
  };

  async function save(mode = "save", auto = false) {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    const snapshot = latest.current;
    let result;
    try {
      result = await saveEntity(entityKey, snapshot, mode);
    } catch {
      saving.current = false;
      setBusy(false);
      showToast(
        "Se perdió la conexión. Tus cambios siguen en el editor.",
        "error",
      );
      return;
    }
    saving.current = false;
    setBusy(false);
    if (!result.ok) {
      showToast(result.error || "No se pudo guardar.", "error");
      return;
    }
    if (latest.current === snapshot) {
      dirty.current = false;
      setHasChanges(false);
    }
    const nextStatus = (
      {
        publish: "published",
        schedule: "scheduled",
        unpublish: "draft",
        archive: "archived",
      } as Record<string, string>
    )[mode];
    if (nextStatus) {
      latest.current = {
        ...latest.current,
        status: nextStatus,
        ...(entityKey === "media" ? { in_gallery: mode === "publish" } : {}),
      };
      setData(latest.current);
    }
    if (result.id && !snapshot.id) {
      const next = { ...latest.current, id: result.id };
      latest.current = next;
      setData(next);
      router.replace(`/admin/${entityKey}/${result.id}`);
    }
    showToast(
      auto
        ? "Borrador guardado automáticamente"
        : mode === "publish"
          ? entityKey === "media"
            ? "¡Publicado con éxito en el sitio oficial!"
            : "¡Publicado en vivo en la página web!"
          : mode === "schedule"
            ? "Publicación programada con éxito"
            : mode === "unpublish"
              ? "Retirado de la web pública"
              : "Cambios guardados.",
    );
    setRevision((r) => r + 1);
    router.refresh();
  }

  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(() => {
    if (entityKey !== "pages") return;
    const interval = setInterval(() => {
      if (dirty.current && latest.current.title)
        void saveRef.current("save", true);
    }, 30000);
    return () => clearInterval(interval);
  }, [entityKey]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const publishable = can(role, entity.category || "content", "publish");
  const editable = can(
    role,
    entity.category || "content",
    data.id ? "update" : "create",
  );

  const titleText = data.id
    ? str(data.title || data.name || data.label) || entity.singular
    : `Nuevo ${entity.singular.toLowerCase()}`;

  // Partition fields into clean, intuitive sections
  const primaryFields: Field[] = [];
  const streamingFields: Field[] = [];
  const advancedFields: Field[] = [];
  const englishFields: Field[] = [];

  for (const f of entity.fields) {
    if (f.key.endsWith("_en")) {
      englishFields.push(f);
    } else if (entityKey === "music" && STREAMING_KEYS.has(f.key)) {
      streamingFields.push(f);
    } else if (ADVANCED_KEYS.has(f.key)) {
      advancedFields.push(f);
    } else {
      primaryFields.push(f);
    }
  }

  // Compute live preview artwork & details
  const ytPreviewId =
    entityKey === "videos"
      ? extractYouTubeId(str(data.video_url || data.embed_url))
      : null;
  const mediaPreviewImage =
    str(
      data.cover_url ||
        data.thumbnail_url ||
        data.poster_url ||
        data.image_url ||
        data.avatar_url,
    ) ||
    (ytPreviewId ? `https://i.ytimg.com/vi/${ytPreviewId}/hqdefault.jpg` : "");
  const audioPreviewUrl = str(data.audio_preview_url);
  const videoPreviewUrl = str(data.video_url || data.embed_url);

  const showLiveWebCard = [
    "music",
    "tracks",
    "videos",
    "events",
    "galleries",
    "press",
  ].includes(entityKey);
  const publicLink = PUBLIC_SECTION_LINKS[entityKey];

  return (
    <div className="editor-view-container">
      {/* Toast Notification */}
      {toast && (
        <div className={`editor-toast toast-${toast.type}`}>
          <Sparkles size={16} />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Sticky Bar */}
      <div className="editor-top-bar">
        <div className="editor-top-left">
          <Link href={`/admin/${entityKey}`} className="editor-back-button">
            <ArrowLeft size={16} />
            <span>{entity.label}</span>
          </Link>
          <div className="editor-title-block">
            <h1 className="editor-heading-title">{titleText}</h1>
            <div className="editor-meta-row">
              {entityKey === "media" ? (
                <span
                  className={`status-badge-modern ${
                    data.in_gallery ? "badge-published" : "badge-draft"
                  }`}
                >
                  <span className="badge-glow-dot"></span>
                  {data.in_gallery
                    ? "Publicada en Galería Oficial"
                    : "En biblioteca · Sin publicar"}
                </span>
              ) : (
                <span
                  className={`status-badge-modern badge-${data.status || "draft"}`}
                >
                  <span className="badge-glow-dot"></span>
                  {data.status === "published"
                    ? "Publicado en vivo"
                    : data.status === "scheduled"
                      ? "Programado"
                      : "Borrador"}
                </span>
              )}
              <span className="autosave-tag">
                {hasChanges ? (
                  <span className="text-amber-500 font-medium">
                    ● Cambios sin guardar
                  </span>
                ) : (
                  <span className="text-emerald-500 font-medium">
                    ✓ Sincronizado
                  </span>
                )}
                {entityKey === "pages" && " · Autoguardado cada 30s"}
              </span>
            </div>
          </div>
        </div>

        <div className="editor-top-actions">
          {publicLink && (
            <Link
              href={publicLink.href}
              target="_blank"
              className="btn-view-public-section"
            >
              <ExternalLink size={14} />
              <span>{publicLink.label}</span>
            </Link>
          )}

          {entityKey === "pages" && data.id && (
            <Button
              variant="outline"
              onClick={() => setPreview(!preview)}
              className={`preview-toggle-btn ${preview ? "active" : ""}`}
            >
              <Eye size={15} />
              <span>{preview ? "Cerrar previa" : "Vista previa"}</span>
            </Button>
          )}

          <Button
            onClick={() => void save("save")}
            disabled={busy || !editable}
            variant="outline"
            className="btn-save-draft"
          >
            <Save size={15} />
            <span>{busy ? "Guardando…" : "Guardar borrador"}</span>
          </Button>

          {entityKey === "media" ? (
            data.in_gallery ? (
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => void save("unpublish")}
                  disabled={busy}
                  variant="outline"
                  className="btn-unpublish"
                  title="Retirar de la galería pública"
                >
                  <span>{busy ? "Retirando…" : "Retirar de Galería"}</span>
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => void save("publish")}
                disabled={busy}
                className="btn-publish-glow"
              >
                <Globe size={15} />
                <span>{busy ? "Publicando…" : "Publicar en Galería"}</span>
              </Button>
            )
          ) : (
            entity.publishing &&
            publishable && (
              <Button
                onClick={() => void save("publish")}
                disabled={busy}
                className="btn-publish-glow"
              >
                <Globe size={15} />
                <span>
                  {busy
                    ? "Publicando…"
                    : data.status === "published"
                      ? "Actualizar en la web"
                      : "Publicar ahora"}
                </span>
              </Button>
            )
          )}
        </div>
      </div>

      {entityKey === "media" && data.id && (
        <MediaActions record={data} role={role} />
      )}

      {/* Main Form Area */}
      <div className={preview ? "editor-with-preview" : "editor-single-pane"}>
        <div className="editor-fields-stack">
          {/* Interactive Live Website Preview Card */}
          {showLiveWebCard && (
            <div className="admin-card live-website-simulator-card">
              <div className="simulator-header">
                <div className="simulator-badge">
                  <Sparkles size={14} className="text-fuchsia-400" />
                  <span>VISTA PREVIA EN TIEMPO REAL · ASÍ SE VERÁ EN TU WEB</span>
                </div>
                <span className="simulator-status-tag">
                  {data.status === "published" ? (
                    <>
                      <CheckCircle2 size={13} className="text-emerald-400" /> Visible para tus fans
                    </>
                  ) : (
                    "Modo vista previa · Pulsa «Publicar ahora» para lanzarlo"
                  )}
                </span>
              </div>

              <div className="simulator-stage">
                <div className="simulator-showcase-card">
                  <div className="simulator-media-box">
                    {mediaPreviewImage ? (
                      <Image
                        src={safeUrl(mediaPreviewImage)}
                        alt={str(data.title || "Vista previa")}
                        fill
                        unoptimized
                        className="simulator-cover-img"
                      />
                    ) : (
                      <div className="simulator-placeholder-art">
                        {entityKey === "videos" ? (
                          <Video size={36} />
                        ) : entityKey === "events" ? (
                          <Calendar size={36} />
                        ) : (
                          <Music size={36} />
                        )}
                        <span>Sube una portada abajo para verla aquí</span>
                      </div>
                    )}
                    {entityKey === "videos" && (
                      <div className="simulator-play-circle">
                        <Play size={22} fill="currentColor" />
                      </div>
                    )}
                    {Boolean(data.featured) && (
                      <span className="simulator-featured-pill">★ DESTACADO</span>
                    )}
                  </div>

                  <div className="simulator-info-box">
                    <div className="simulator-eyebrow-row">
                      <span className="simulator-type-chip">
                        {str(
                          data.release_type ||
                            data.platform ||
                            data.publication ||
                            entity.singular,
                        ).toUpperCase()}
                      </span>
                      {Boolean(data.release_date || data.event_date || data.start_at) && (
                        <span className="simulator-date-chip">
                          {formatDate(
                            data.release_date || data.event_date || data.start_at,
                          )}
                        </span>
                      )}
                    </div>

                    <h3 className="simulator-card-title">
                      {str(data.title) || `Título de tu ${entity.singular.toLowerCase()}…`}
                    </h3>

                    {entityKey === "events" && Boolean(data.venue || data.city) && (
                      <p className="simulator-location-row">
                        <MapPin size={14} />
                        <span>
                          {[str(data.venue), str(data.city), str(data.country)]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </p>
                    )}

                    {audioPreviewUrl && (
                      <div className="simulator-audio-wrap">
                        <audio
                          controls
                          src={safeUrl(audioPreviewUrl)}
                          className="w-full h-9"
                        />
                      </div>
                    )}

                    {videoPreviewUrl && !audioPreviewUrl && (
                      <div className="simulator-video-url-pill">
                        <Play size={12} />
                        <span className="truncate">{videoPreviewUrl}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Essential Primary Form Fields Card */}
          <div className="admin-card editor-form-card">
            <div className="editor-section-header">
              <div className="flex items-center gap-2">
                <Sparkles size={20} className="text-fuchsia-600" />
                <div>
                  <h2 className="editor-section-title">
                    Información Principal de tu {entity.singular}
                  </h2>
                  <p className="editor-section-subtitle">
                    Completa los datos esenciales y sube tus archivos directamente aquí.
                  </p>
                </div>
              </div>
            </div>

            <div className="form-grid">
              {primaryFields.map((f) => (
                <FieldControl
                  key={f.key}
                  field={f}
                  value={data[f.key]}
                  options={options}
                  disabled={
                    entity.readOnly &&
                    f.key !== "status" &&
                    entityKey !== "users"
                  }
                  onChange={(v) => change({ ...latest.current, [f.key]: v })}
                />
              ))}
            </div>
          </div>

          {/* Dedicated Streaming Platforms Card for Music */}
          {streamingFields.length > 0 && (
            <div className="admin-card editor-streaming-card">
              <div className="editor-section-header">
                <div className="flex items-center gap-2">
                  <Headphones size={20} className="text-fuchsia-400" />
                  <div>
                    <h2 className="editor-section-title">
                      Plataformas de Streaming Musical
                    </h2>
                    <p className="editor-section-subtitle">
                      Pega los enlaces donde tus fans pueden escuchar este lanzamiento (Spotify, YouTube, Apple Music…).
                    </p>
                  </div>
                </div>
              </div>
              <div className="form-grid">
                {streamingFields.map((f) => (
                  <FieldControl
                    key={f.key}
                    field={f}
                    value={data[f.key]}
                    options={options}
                    onChange={(v) => change({ ...latest.current, [f.key]: v })}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Block Editor for Pages */}
          {entityKey === "pages" && (
            <div className="admin-card block-editor-card">
              <div className="card-header-clean">
                <h2>Secciones & Bloques Interactivos</h2>
                <span className="subtle-tag">Drag & Drop activo</span>
              </div>
              <BlockEditor
                value={(data.sections || []) as Block[]}
                options={options}
                onChange={(sections) => change({ ...latest.current, sections })}
              />
            </div>
          )}

          {/* Collapsible Advanced Options, Scheduling, SEO & English Translation */}
          {(advancedFields.length > 0 ||
            englishFields.length > 0 ||
            (entity.publishing && publishable)) && (
            <details className="admin-card admin-advanced-accordion">
              <summary className="advanced-accordion-summary">
                <div className="summary-left">
                  <Sliders size={17} className="text-fuchsia-400" />
                  <div>
                    <strong>
                      Opciones Avanzadas, Programación, SEO y Traducción (Opcional)
                    </strong>
                    <span>
                      Personaliza enlaces (slug), programación automática, buscadores (Google) o versión en inglés
                    </span>
                  </div>
                </div>
                <span className="summary-pill">Expandir</span>
              </summary>

              <div className="advanced-accordion-body">
                {advancedFields.length > 0 && (
                  <div className="advanced-sub-block">
                    <h3 className="advanced-sub-title">
                      Ajustes Técnicos y Buscadores (SEO)
                    </h3>
                    <div className="form-grid">
                      {advancedFields.map((f) => (
                        <FieldControl
                          key={f.key}
                          field={f}
                          value={data[f.key]}
                          options={options}
                          onChange={(v) =>
                            change({ ...latest.current, [f.key]: v })
                          }
                        />
                      ))}
                      {entity.publishing && (
                        <FieldControl
                          field={{
                            key: "is_demo",
                            label: "Marcar como contenido de demostración",
                            type: "boolean",
                          }}
                          value={data.is_demo}
                          onChange={(v) =>
                            change({ ...latest.current, is_demo: v })
                          }
                        />
                      )}
                    </div>
                  </div>
                )}

                {englishFields.length > 0 && (
                  <div className="advanced-sub-block">
                    <h3 className="advanced-sub-title">
                      <Languages size={15} /> Traducción al Inglés (Opcional)
                    </h3>
                    <p className="text-xs text-slate-400 mb-3">
                      Si dejas estos campos vacíos, la web mostrará automáticamente tu contenido en español.
                    </p>
                    <div className="form-grid">
                      {englishFields.map((f) => (
                        <FieldControl
                          key={f.key}
                          field={f}
                          value={data[f.key]}
                          options={options}
                          onChange={(v) =>
                            change({ ...latest.current, [f.key]: v })
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}

                {entity.publishing && publishable && (
                  <div className="advanced-sub-block">
                    <h3 className="advanced-sub-title">
                      <Clock size={15} /> Programar Fecha de Estreno & Estado
                    </h3>
                    <FieldControl
                      field={{
                        key: "scheduled_at",
                        label: "Fecha y hora de estreno (hora local)",
                        type: "datetime",
                      }}
                      value={data.scheduled_at}
                      onChange={(v) =>
                        change({ ...latest.current, scheduled_at: v })
                      }
                    />
                    <div className="row wrap mt-4">
                      <Button
                        variant="outline"
                        disabled={busy || !data.scheduled_at}
                        onClick={() => void save("schedule")}
                        className="btn-schedule"
                      >
                        <Clock size={14} />
                        Programar fecha
                      </Button>
                      {data.id && (
                        <>
                          <Button
                            variant="outline"
                            disabled={busy}
                            onClick={() => void save("unpublish")}
                          >
                            Pasar a borrador (Ocultar de la web)
                          </Button>
                          <Button
                            variant="outline"
                            disabled={busy}
                            onClick={() => void save("archive")}
                          >
                            Archivar
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </details>
          )}

          {/* Duplicate Action */}
          {!entity.readOnly && data.id && (
            <div className="editor-utility-row">
              <Button
                variant="outline"
                disabled={busy}
                onClick={async () => {
                  const clone = {
                    ...data,
                    title: `${data.title || entity.singular} (copia)`,
                    slug: `${data.slug || entityKey}-copia-${Date.now()}`,
                  };
                  delete clone.id;
                  const result = await saveEntity(entityKey, clone);
                  if (result.ok) {
                    showToast("Copia creada como nuevo borrador");
                    router.push(`/admin/${entityKey}/${result.id}`);
                  } else {
                    showToast(result.error || "No se pudo duplicar", "error");
                  }
                }}
                className="btn-duplicate"
              >
                <Copy size={15} />
                Duplicar como borrador
              </Button>
            </div>
          )}

          {/* Revisions History for Pages */}
          {entityKey === "pages" && revisions.length > 0 && (
            <div className="admin-card revisions-card">
              <div className="card-header-clean">
                <h2>Historial de Revisiones</h2>
                <span className="subtle-tag">{revisions.length} guardadas</span>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Restaurar una versión previa no altera la web pública hasta que decidas volver a publicar.
              </p>
              <div className="revisions-list">
                {revisions.map((r) => (
                  <div className="revision-row-modern" key={r.id}>
                    <div className="revision-time">
                      <History size={14} className="text-slate-400" />
                      <span>
                        {formatDate(r.created_at)} ·{" "}
                        {new Date(str(r.created_at)).toLocaleTimeString("es-CO")}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        const result = await restoreRevision(str(r.id));
                        setBusy(false);
                        if (result.ok) {
                          const next = {
                            ...(r.snapshot as RecordData),
                            id: data.id,
                          };
                          change(next);
                          dirty.current = false;
                          setHasChanges(false);
                          showToast("Revisión restaurada como borrador");
                          setRevision((n) => n + 1);
                          router.refresh();
                        } else {
                          showToast(
                            result.error || "No se pudo restaurar",
                            "error",
                          );
                        }
                      }}
                      className="btn-restore"
                    >
                      Restaurar
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live Device Preview Pane */}
        {preview && data.id && (
          <aside className="editor-live-preview-pane">
            <div className="preview-device-toolbar">
              <div className="device-buttons-group">
                <button
                  className={`device-btn ${width === "100%" ? "active" : ""}`}
                  onClick={() => setWidth("100%")}
                  title="Pantalla grande (Desktop)"
                >
                  <Monitor size={16} />
                  <span>Desktop</span>
                </button>
                <button
                  className={`device-btn ${width === "768px" ? "active" : ""}`}
                  onClick={() => setWidth("768px")}
                  title="Tablet (768px)"
                >
                  <Tablet size={16} />
                  <span>Tablet</span>
                </button>
                <button
                  className={`device-btn ${width === "390px" ? "active" : ""}`}
                  onClick={() => setWidth("390px")}
                  title="Móvil (390px)"
                >
                  <Smartphone size={16} />
                  <span>Móvil</span>
                </button>
              </div>

              <Link
                href={`/preview/${data.id}`}
                target="_blank"
                className="open-tab-link"
              >
                <span>Abrir en pestaña</span>
                <ExternalLink size={13} />
              </Link>
            </div>

            <div className="preview-iframe-wrapper">
              <iframe
                key={revision}
                title="Previsualización privada de la página"
                src={`/preview/${data.id}`}
                style={{ width, maxWidth: "100%" }}
                className="preview-iframe"
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
