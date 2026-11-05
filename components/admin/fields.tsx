"use client";
import dynamic from "next/dynamic";
import { useState, useId, useRef } from "react";
import {
  Upload,
  Image as ImageIcon,
  Music,
  Video,
  Check,
  X,
  FolderOpen,
  Sparkles,
  Play,
} from "lucide-react";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { str, safeUrl } from "@/lib/utils";
import type { Field, RecordData } from "@/types/cms";

const RichEditor = dynamic(() => import("@/components/editor/rich-editor"), {
  ssr: false,
  loading: () => <p>Cargando editor…</p>,
});

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

export function FieldControl({
  field,
  value,
  onChange,
  options = {},
  disabled = false,
}: {
  field: Field;
  value: unknown;
  onChange: (v: unknown) => void;
  options?: Record<string, RecordData[]>;
  disabled?: boolean;
}) {
  const [picker, setPicker] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [localMedia, setLocalMedia] = useState<RecordData[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const type = field.type;

  if (type === "boolean")
    return (
      <label className="check-label modern-toggle-card">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <span className="toggle-label-text">{field.label}</span>
      </label>
    );

  if (type === "rich")
    return (
      <div className="field field-full-width">
        <span className="field-label">{field.label}</span>
        <RichEditor value={str(value)} onChange={onChange} />
      </div>
    );

  let input;
  if (type === "select" || type === "relation")
    input = (
      <select
        id={id}
        className="input"
        value={str(value)}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      >
        <option value="">Seleccionar…</option>
        {type === "select"
          ? field.options?.map((o) => (
              <option key={o} value={o}>
                {field.optionLabels?.[o] || o}
              </option>
            ))
          : (options[field.relation || ""] || []).map((o) => (
              <option value={o.id} key={o.id}>
                {str(o.title || o.name || o.label || o.original_name || o.id)}
              </option>
            ))}
      </select>
    );
  else if (type === "textarea")
    input = (
      <Textarea
        id={id}
        rows={4}
        value={str(value)}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
    );
  else
    input = (
      <Input
        id={id}
        placeholder={
          type === "image"
            ? "Sube una imagen o pega el enlace aquí…"
            : type === "video"
              ? "Sube un video MP4 o pega un enlace de YouTube…"
              : type === "audio"
                ? "Sube un archivo MP3/WAV o pega el enlace…"
                : type === "url"
                  ? "https://..."
                  : undefined
        }
        type={
          type === "number"
            ? "number"
            : type === "datetime"
              ? "datetime-local"
              : type === "date"
                ? "date"
                : type === "color"
                  ? "color"
                  : "text"
        }
        step={type === "number" ? "any" : undefined}
        value={
          type === "datetime" && value ? localDateValue(str(value)) : str(value)
        }
        onChange={(e) =>
          onChange(
            type === "number"
              ? e.target.value === ""
                ? null
                : Number(e.target.value)
              : type === "datetime"
                ? e.target.value
                  ? new Date(e.target.value).toISOString()
                  : ""
                : e.target.value,
          )
        }
        disabled={disabled}
      />
    );

  const media = ["image", "video", "audio"].includes(type || "");
  const allMedia = [...localMedia, ...(options.media || [])];
  const records = allMedia.filter((m) =>
    str(m.mime_type).startsWith(
      type === "image" ? "image/" : type === "video" ? "video/" : "audio/",
    ),
  );

  const acceptMime =
    type === "image"
      ? "image/jpeg,image/png,image/webp,image/avif,image/gif"
      : type === "video"
        ? "video/mp4,video/webm"
        : "audio/mpeg,audio/wav,audio/ogg,audio/mp4";

  async function handleDirectUpload(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file || uploading) return;
    setUploading(true);
    setUploadMsg(`Subiendo ${file.name}…`);
    try {
      const { supabaseBrowser } = await import("@/lib/supabase/browser");
      const client = supabaseBrowser();
      const metadata = { name: file.name, mime: file.type, size: file.size };
      const signRes = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "sign", ...metadata }),
      });
      const signed = await signRes.json();
      if (!signRes.ok) throw new Error(signed.error || "No se pudo firmar la subida");

      const { error } = await client.storage
        .from(signed.bucket)
        .uploadToSignedUrl(signed.path, signed.token, file, {
          contentType: file.type,
        });
      if (error) throw error;

      const completeRes = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "complete",
          path: signed.path,
          ...metadata,
        }),
      });
      const result = await completeRes.json();
      if (!completeRes.ok) throw new Error(result.error || "Error al registrar archivo");

      if (result.url) {
        onChange(result.url);
        setLocalMedia((prev) => [
          {
            id: result.id || crypto.randomUUID(),
            title: file.name.replace(/\.[^.]+$/, ""),
            original_name: file.name,
            url: result.url,
            mime_type: file.type,
          },
          ...prev,
        ]);
        setUploadMsg("¡Archivo cargado y listo!");
        setTimeout(() => setUploadMsg(null), 3500);
      }
    } catch (err) {
      setUploadMsg(`Error: ${(err as Error).message}`);
      setTimeout(() => setUploadMsg(null), 5000);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const strVal = str(value);
  const ytId = type === "video" ? extractYouTubeId(strVal) : null;

  return (
    <div className={`field ${media ? "field-media-enhanced" : ""}`}>
      <label htmlFor={id}>
        {field.label}
        {field.required ? " *" : ""}
      </label>

      {media && !disabled && (
        <input
          ref={fileInputRef}
          type="file"
          hidden
          accept={acceptMime}
          onChange={(e) => void handleDirectUpload(e.target.files)}
        />
      )}

      {/* Visual Interactive Dropzone & Live Preview for Media Fields */}
      {media && (
        <div
          className={`inline-media-studio ${dragOver ? "is-dragging" : ""} ${
            strVal ? "has-media" : ""
          }`}
          onDragOver={(e) => {
            if (disabled) return;
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            if (disabled) return;
            e.preventDefault();
            setDragOver(false);
            void handleDirectUpload(e.dataTransfer.files);
          }}
        >
          {strVal ? (
            <div className="inline-media-active-preview">
              {type === "image" && (
                <div className="inline-image-preview-wrap">
                  <img
                    src={safeUrl(strVal)}
                    alt={field.label}
                    className="inline-image-preview-el"
                  />
                  <div className="inline-image-overlay-bar">
                    <span className="inline-media-ready-chip">
                      <Check size={12} /> Imagen lista
                    </span>
                    {!disabled && (
                      <div className="inline-overlay-actions">
                        <button
                          type="button"
                          className="inline-mini-btn"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload size={12} /> Subir otra
                        </button>
                        <button
                          type="button"
                          className="inline-mini-btn danger"
                          onClick={() => onChange("")}
                          title="Quitar imagen"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {type === "audio" && (
                <div className="inline-audio-preview-wrap">
                  <div className="inline-audio-header">
                    <span className="inline-media-ready-chip">
                      <Music size={13} /> Audio cargado
                    </span>
                    {!disabled && (
                      <button
                        type="button"
                        className="inline-mini-btn danger"
                        onClick={() => onChange("")}
                      >
                        <X size={12} /> Quitar
                      </button>
                    )}
                  </div>
                  <audio
                    controls
                    src={safeUrl(strVal)}
                    className="inline-audio-element"
                  />
                </div>
              )}

              {type === "video" && (
                <div className="inline-video-preview-wrap">
                  {ytId ? (
                    <div className="inline-yt-preview">
                      <img
                        src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`}
                        alt="Miniatura de YouTube"
                        className="inline-image-preview-el"
                      />
                      <div className="inline-image-overlay-bar">
                        <span className="inline-media-ready-chip yt-chip">
                          <Play size={12} /> YouTube detectado ({ytId})
                        </span>
                        {!disabled && (
                          <button
                            type="button"
                            className="inline-mini-btn danger"
                            onClick={() => onChange("")}
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="inline-native-video-preview">
                      <video
                        controls
                        src={safeUrl(strVal)}
                        className="inline-video-element"
                      />
                      {!disabled && (
                        <div className="inline-video-bar">
                          <span className="inline-media-ready-chip">
                            <Video size={12} /> Video listo
                          </span>
                          <button
                            type="button"
                            className="inline-mini-btn danger"
                            onClick={() => onChange("")}
                          >
                            <X size={12} /> Quitar
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            !disabled && (
              <div
                className="inline-media-empty-drop"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="inline-drop-icon">
                  {type === "image" ? (
                    <ImageIcon size={22} />
                  ) : type === "audio" ? (
                    <Music size={22} />
                  ) : (
                    <Video size={22} />
                  )}
                </div>
                <div className="inline-drop-copy">
                  <strong>
                    {uploading
                      ? "Subiendo tu archivo…"
                      : type === "image"
                        ? "Haz clic para subir una foto o arrástrala aquí"
                        : type === "audio"
                          ? "Haz clic para subir tu canción (MP3 / WAV)"
                          : "Haz clic para subir un video MP4 o pega un link de YouTube abajo"}
                  </strong>
                  <span>
                    Se guardará automáticamente y quedará listo para publicar
                  </span>
                </div>
              </div>
            )
          )}

          {uploadMsg && (
            <div className="inline-upload-feedback">
              <Sparkles size={13} />
              <span>{uploadMsg}</span>
            </div>
          )}
        </div>
      )}

      <div className={media ? "media-field" : ""}>
        {input}
        {media && !disabled && (
          <div className="media-field-buttons">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="btn-inline-upload"
            >
              <Upload size={14} />
              <span>{uploading ? "Subiendo…" : "Subir archivo"}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPicker(true)}
            >
              {field.pickerLabel || "Biblioteca"}
            </Button>
          </div>
        )}
      </div>

      {media && (
        <Modal
          open={picker}
          onOpenChange={setPicker}
          title={`Elegir ${field.label.toLowerCase()}`}
        >
          <div className="picker-visual-header">
            <p className="text-xs text-slate-400">
              Selecciona un archivo de tu biblioteca o sube uno nuevo directamente desde tu computadora:
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setPicker(false);
                fileInputRef.current?.click();
              }}
            >
              <Upload size={14} />
              <span>Subir nuevo desde mi equipo</span>
            </Button>
          </div>

          <div className="picker-list picker-visual-grid">
            {records.length ? (
              records.map((m) => {
                const isImg = str(m.mime_type).startsWith("image/");
                const labelText = str(m.title || m.original_name);
                return (
                  <button
                    type="button"
                    key={m.id}
                    aria-label={labelText}
                    className={`picker-visual-card ${
                      strVal === str(m.url) ? "is-selected" : ""
                    }`}
                    onClick={() => {
                      onChange(m.url);
                      setPicker(false);
                    }}
                  >
                    {isImg && m.url ? (
                      <span className="picker-card-thumb">
                        <img src={safeUrl(str(m.url))} alt={labelText} />
                      </span>
                    ) : (
                      <span className="picker-card-icon">
                        {type === "audio" ? (
                          <Music size={22} />
                        ) : type === "video" ? (
                          <Video size={22} />
                        ) : (
                          <FolderOpen size={22} />
                        )}
                      </span>
                    )}
                    <span className="picker-card-title">{labelText}</span>
                  </button>
                );
              })
            ) : (
              <p className="picker-empty-msg">
                Aún no hay archivos en esta categoría. Usa el botón «Subir archivo» para cargar uno directamente.
              </p>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

function localDateValue(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
