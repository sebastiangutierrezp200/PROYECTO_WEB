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
  Check,
  ExternalLink,
  Clock,
  Play,
  Music,
  Video,
  Eye,
  History,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldControl } from "./fields";
import { BlockEditor } from "@/components/editor/block-editor";
import { entities } from "@/lib/registry";
import { saveEntity, restoreRevision } from "@/lib/actions/cms";
import { can } from "@/lib/permissions";
import { str, formatDate, safeUrl } from "@/lib/utils";
import type { Block, RecordData, Role } from "@/types/cms";
import { MediaActions } from "./media-actions";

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
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);
  const [width, setWidth] = useState("100%");
  const [preview, setPreview] = useState(false);
  const [revision, setRevision] = useState(0);
  const latest = useRef(data);
  const dirty = useRef(false);
  const saving = useRef(false);
  const [hasChanges, setHasChanges] = useState(false);

  const showToast = (text: string, type: "success" | "error" | "info" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const change = (next: RecordData) => {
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
      showToast("Se perdió la conexión. Tus cambios siguen en el editor.", "error");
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
        ...(entityKey === "media"
          ? { in_gallery: mode === "publish" }
          : {}),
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
            ? "¡Foto publicada con éxito en la Galería Oficial!"
            : "¡Publicado en vivo en la página web!"
          : mode === "schedule"
            ? "Publicación programada con éxito"
            : mode === "unpublish"
              ? entityKey === "media"
                ? "Foto retirada de la galería pública"
                : "Retirado de la web pública"
              : "Cambios guardados con éxito"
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

  const mediaPreviewImage = (data.cover_url || data.thumbnail_url || data.poster_url || data.avatar_url) as string;
  const audioPreviewUrl = data.audio_preview_url as string;
  const videoPreviewUrl = (data.video_url || data.embed_url) as string;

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
                <span className={`status-badge-modern badge-${data.status || "draft"}`}>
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
                  <span className="text-amber-500 font-medium">● Cambios sin guardar</span>
                ) : (
                  <span className="text-emerald-500 font-medium">✓ Sincronizado</span>
                )}
                {entityKey === "pages" && " · Autoguardado cada 30s"}
              </span>
            </div>
          </div>
        </div>

        <div className="editor-top-actions">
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
            <span>
              {busy
                ? "Guardando…"
                : entityKey === "media" || data.status === "published"
                  ? "Guardar cambios"
                  : "Guardar borrador"}
            </span>
          </Button>

          {entityKey === "media" ? (
            data.in_gallery ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/galeria"
                  target="_blank"
                  className="btn-publish-glow"
                  style={{ textDecoration: "none" }}
                >
                  <ExternalLink size={15} />
                  <span>Ver en la web</span>
                </Link>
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
                <span>{busy ? "Publicando…" : "Publicar ahora"}</span>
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
          {/* Quick Media Live Preview if present */}
          {(mediaPreviewImage || audioPreviewUrl || videoPreviewUrl) && (
            <div className="admin-card live-media-preview-card">
              <div className="preview-card-header">
                <Sparkles size={14} className="text-fuchsia-500" />
                <span>Vista Previa Multimedia</span>
              </div>
              <div className="preview-card-body">
                {mediaPreviewImage && (
                  <div className="preview-thumb-box">
                    <Image
                      src={safeUrl(mediaPreviewImage)}
                      alt="Portada"
                      fill
                      className="preview-cover-img"
                    />
                  </div>
                )}
                <div className="preview-media-controls">
                  {audioPreviewUrl && (
                    <div className="audio-preview-box">
                      <span className="audio-label">
                        <Music size={14} /> Reproducir fragmento de audio:
                      </span>
                      <audio controls src={safeUrl(audioPreviewUrl)} className="w-full h-8" />
                    </div>
                  )}
                  {videoPreviewUrl && (
                    <div className="video-link-badge">
                      <Video size={14} />
                      <span className="truncate">{videoPreviewUrl}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Form Fields Card */}
          <div className="admin-card editor-form-card">
            <h2 className="editor-section-title">Información Principal</h2>
            <div className="form-grid">
              {entity.fields.map((f) => (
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

              {entity.publishing && (
                <FieldControl
                  field={{
                    key: "is_demo",
                    label: "Marcar como contenido de demostración",
                    type: "boolean",
                  }}
                  value={data.is_demo}
                  onChange={(v) => change({ ...latest.current, is_demo: v })}
                />
              )}
            </div>
          </div>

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

          {/* Scheduling & Publication Card */}
          {entity.publishing && publishable && (
            <div className="admin-card schedule-card">
              <h2 className="editor-section-title">Programación & Estado</h2>
              <p className="text-sm text-slate-500 mb-4">
                Programa la fecha exacta de publicación o cambia la visibilidad pública.
              </p>
              <FieldControl
                field={{
                  key: "scheduled_at",
                  label: "Fecha y hora de estreno (hora local)",
                  type: "datetime",
                }}
                value={data.scheduled_at}
                onChange={(v) => change({ ...latest.current, scheduled_at: v })}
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
                      Despublicar (Mover a borrador)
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
                          showToast(result.error || "No se pudo restaurar", "error");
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
