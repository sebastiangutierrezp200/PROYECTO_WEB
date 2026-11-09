"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Grid2X2,
  List,
  File,
  Copy,
  Check,
  Sparkles,
  Music,
  Video,
  FileText,
  Search,
  ExternalLink,
  Globe,
  Plus,
  Trash2,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  publishMediaToGallery,
  unpublishMediaFromGallery,
} from "@/lib/actions/cms";
import { deleteMedia } from "@/lib/actions/media";
import { str, safeUrl } from "@/lib/utils";
import type { RecordData } from "@/types/cms";

export function MediaLibrary({
  records: initialRecords,
  inGalleryMediaIds = [],
}: {
  records: RecordData[];
  inGalleryMediaIds?: string[];
}) {
  const [items, setItems] = useState<RecordData[]>(initialRecords);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [galleryIds, setGalleryIds] = useState<string[]>(inGalleryMediaIds);
  const [autoPublishGallery, setAutoPublishGallery] = useState(false);
  const [toast, setToast] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Keep items updated when server updates
  const [prevInitial, setPrevInitial] = useState(initialRecords);
  if (initialRecords !== prevInitial) {
    setPrevInitial(initialRecords);
    setItems(initialRecords);
  }

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  async function handleDelete(m: RecordData) {
    const title = str(m.title || m.original_name || "este archivo");
    if (
      !confirm(
        `¿Eliminar "${title}" de la biblioteca? Se retirará de la web de inmediato.`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const res = await deleteMedia(str(m.id));
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== m.id));
        setGalleryIds((prev) => prev.filter((id) => id !== str(m.id)));
        showToast("¡Archivo eliminado y retirado de la web en tiempo real!");
        router.refresh();
      } else {
        showToast(res.error || "No se pudo eliminar el archivo.", "error");
      }
    } catch (e) {
      showToast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function upload(files: FileList | null) {
    if (!files || busy) return;
    setBusy(true);
    let count = 0;
    try {
      const client = supabaseBrowser();
      for (const file of Array.from(files)) {
        showToast(`Subiendo ${file.name}…`);
        const metadata = { name: file.name, mime: file.type, size: file.size };
        const response = await fetch("/api/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ step: "sign", ...metadata }),
        });
        const signed = await response.json();
        if (!response.ok) throw new Error(signed.error);
        const { error } = await client.storage
          .from(signed.bucket)
          .uploadToSignedUrl(signed.path, signed.token, file, {
            contentType: file.type,
          });
        if (error) throw error;
        const complete = await fetch("/api/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            step: "complete",
            path: signed.path,
            ...metadata,
          }),
        });
        const result = await complete.json();
        if (!complete.ok) throw new Error(result.error);

        // Optimistically add the uploaded item immediately so it shows without waiting
        if (result.id && result.url) {
          const newItem: RecordData = {
            id: result.id,
            title: file.name.replace(/\.[^.]+$/, ""),
            original_name: file.name,
            mime_type: file.type,
            url: result.url,
            file_size: file.size,
            created_at: new Date().toISOString(),
          };
          setItems((prev) => [newItem, ...prev.filter((p) => p.id !== result.id)]);
        }

        // Auto-publish to official web if option enabled
        if (
          autoPublishGallery &&
          (file.type.startsWith("image/") ||
            file.type.startsWith("video/") ||
            file.type.startsWith("audio/")) &&
          result.id
        ) {
          await publishMediaToGallery(result.id);
          setGalleryIds((prev) => [...prev, result.id]);
        }

        count++;
      }
      showToast(
        autoPublishGallery
          ? `¡${count} foto(s) guardadas y publicadas en la Galería Oficial!`
          : `¡${count} archivo(s) guardados con éxito en la biblioteca!`
      );
    } catch (e) {
      showToast(`${count} archivos guardados. ${(e as Error).message}`, "error");
    } finally {
      setBusy(false);
      router.refresh();
      if (picker.current) picker.current.value = "";
    }
  }

  const filtered = items.filter(
    (m) =>
      (!filter || str(m.mime_type).startsWith(filter)) &&
      `${m.title} ${m.original_name} ${m.alt_text}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="collection-view-container">
      {/* Toast */}
      {toast && (
        <div className={`editor-toast toast-${toast.type}`}>
          <Sparkles size={16} />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Header */}
      <div className="collection-header">
        <div className="collection-header-left">
          <div className="collection-badge-chip">
            <Sparkles size={14} className="text-fuchsia-500" />
            <span>ALMACENAMIENTO OFICIAL</span>
          </div>
          <h1 className="collection-title">Biblioteca de Medios</h1>
          <p className="collection-subtitle">
            Sube y administra imágenes oficiales, fragmentos de audio, videos y documentos para la web.
          </p>
        </div>

        <div className="collection-header-actions">
          <Link
            href="/galeria"
            target="_blank"
            className="btn-secondary-outline"
            style={{ textDecoration: "none" }}
          >
            <ExternalLink size={15} />
            <span>Ver Galería Oficial</span>
          </Link>

          <Button
            onClick={() => picker.current?.click()}
            disabled={busy}
            className="btn-primary-glow"
          >
            <Upload size={16} />
            <span>{busy ? "Subiendo…" : "Subir archivos"}</span>
          </Button>
        </div>
      </div>

      <input
        ref={picker}
        type="file"
        multiple
        hidden
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,audio/mpeg,audio/wav,audio/ogg,application/pdf"
        onChange={(e) => void upload(e.target.files)}
      />

      {/* Interactive Drag & Drop Zone */}
      <div
        className={`modern-upload-dropzone ${busy ? "uploading" : ""}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void upload(e.dataTransfer.files);
        }}
        onClick={() => picker.current?.click()}
      >
        <div className="dropzone-icon-glow">
          <Upload size={32} />
        </div>
        <div className="dropzone-text">
          <h3>Arrastra tus fotografías o archivos aquí</h3>
          <p>
            Imágenes hasta 10 MB · Videos hasta 100 MB · Audios y documentos hasta 20 MB
          </p>
        </div>

        <div
          className="dropzone-extra-option"
          onClick={(e) => e.stopPropagation()}
        >
          <label className="auto-publish-toggle">
            <input
              type="checkbox"
              checked={autoPublishGallery}
              onChange={(e) => setAutoPublishGallery(e.target.checked)}
            />
            <span>Publicar fotos automáticamente en la Galería Oficial de la web</span>
          </label>
        </div>
      </div>

      {/* Control Bar: Filter pills + Search + View switch */}
      <div className="collection-control-bar mt-6">
        <div className="collection-search-wrap">
          <Search size={16} className="search-icon" />
          <Input
            aria-label="Buscar archivos"
            placeholder="Buscar por nombre o descripción…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="collection-search-input"
          />
          {search && (
            <button className="clear-search-btn" onClick={() => setSearch("")}>
              ✕
            </button>
          )}
        </div>

        <div className="status-filter-pills">
          <button
            className={`filter-pill ${filter === "" ? "active" : ""}`}
            onClick={() => setFilter("")}
          >
            Todos ({items.length})
          </button>
          <button
            className={`filter-pill ${filter === "image/" ? "active" : ""}`}
            onClick={() => setFilter("image/")}
          >
            Fotos & Imágenes
          </button>
          <button
            className={`filter-pill ${filter === "audio/" ? "active" : ""}`}
            onClick={() => setFilter("audio/")}
          >
            Audio
          </button>
          <button
            className={`filter-pill ${filter === "video/" ? "active" : ""}`}
            onClick={() => setFilter("video/")}
          >
            Videos
          </button>
          <button
            className={`filter-pill ${filter === "application/" ? "active" : ""}`}
            onClick={() => setFilter("application/")}
          >
            Documentos
          </button>
        </div>

        <div className="view-mode-toggle">
          <button
            className={`toggle-btn ${view === "grid" ? "active" : ""}`}
            onClick={() => setView("grid")}
            title="Vista cuadrícula"
          >
            <Grid2X2 size={16} />
          </button>
          <button
            className={`toggle-btn ${view === "list" ? "active" : ""}`}
            onClick={() => setView("list")}
            title="Vista lista"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* Grid or List of Media */}
      {view === "grid" ? (
        <div className="media-modern-grid">
          {filtered.map((m) => {
            const isImage = str(m.mime_type).startsWith("image/");
            const isAudio = str(m.mime_type).startsWith("audio/");
            const isVideo = str(m.mime_type).startsWith("video/");
            const isCopied = copiedId === m.id;
            const inGal = galleryIds.includes(str(m.id));

            return (
              <article className="media-card-modern" key={m.id}>
                <Link href={`/admin/media/${m.id}`} className="media-thumb-link">
                  <div className="media-thumb-container">
                    {isImage ? (
                      <Image
                        src={safeUrl(m.url)}
                        alt={str(m.alt_text || m.title)}
                        fill
                        unoptimized
                        className="media-thumb-img"
                        sizes="(max-width: 768px) 100vw, 250px"
                      />
                    ) : (
                      <div className="media-file-icon-box">
                        {isAudio ? (
                          <Music size={40} className="text-pink-500" />
                        ) : isVideo ? (
                          <Video size={40} className="text-blue-500" />
                        ) : (
                          <FileText size={40} className="text-slate-400" />
                        )}
                      </div>
                    )}
                    <span className="media-mime-badge">
                      {str(m.mime_type).split("/")[1]?.toUpperCase() || "FILE"}
                    </span>

                    {/* Official gallery / videos / music status badge */}
                    {(isImage || isVideo || isAudio) && (
                      <span
                        className={`media-gallery-chip ${
                          inGal ? "is-live" : "is-library"
                        }`}
                      >
                        {inGal
                          ? isVideo
                            ? "● En Videos Oficiales"
                            : isAudio
                              ? "● En Música Oficial"
                              : "● En Galería Oficial"
                          : "Biblioteca"}
                      </span>
                    )}
                  </div>
                </Link>

                <div className="media-card-info">
                  <strong
                    className="media-card-title truncate"
                    title={str(m.title || m.original_name)}
                  >
                    {str(m.title || m.original_name)}
                  </strong>
                  <span className="media-card-size">
                    {(Number(m.file_size) / 1048576).toFixed(2)} MB
                  </span>

                  <div className="media-card-actions">
                    <button
                      className={`copy-url-btn ${isCopied ? "copied" : ""}`}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(str(m.url));
                          setCopiedId(str(m.id));
                          showToast("Enlace público copiado al portapapeles");
                          setTimeout(() => setCopiedId(null), 2500);
                        } catch {
                          showToast("No se pudo copiar", "error");
                        }
                      }}
                      title="Copiar URL para usar en la web"
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{isCopied ? "¡Copiado!" : "Copiar URL"}</span>
                    </button>

                    {/* Quick 1-click publish button for images, videos, and audio */}
                    {(isImage || isVideo || isAudio) && (
                      <button
                        className={`media-quick-pub-btn ${
                          inGal ? "is-active" : ""
                        }`}
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (inGal) {
                            const res = await unpublishMediaFromGallery(
                              str(m.id)
                            );
                            if (res.ok) {
                              setGalleryIds((prev) =>
                                prev.filter((id) => id !== str(m.id))
                              );
                              showToast(
                                isVideo
                                  ? "Video retirado de la sección oficial"
                                  : isAudio
                                    ? "Canción retirada de la sección oficial"
                                    : "Foto retirada de la galería oficial"
                              );
                              router.refresh();
                            }
                          } else {
                            const res = await publishMediaToGallery(str(m.id));
                            if (res.ok) {
                              setGalleryIds((prev) => [...prev, str(m.id)]);
                              showToast(
                                isVideo
                                  ? "¡Video publicado con éxito en Videos Oficiales!"
                                  : isAudio
                                    ? "¡Canción publicada con éxito en Música Oficial!"
                                    : "¡Foto publicada con éxito en la Galería Oficial!"
                              );
                              router.refresh();
                            }
                          }
                        }}
                        title={
                          inGal
                            ? "Retirar de la web pública"
                            : isVideo
                              ? "Publicar en Videos Oficiales"
                              : isAudio
                                ? "Publicar en Música Oficial"
                                : "Publicar en la Galería Oficial"
                        }
                      >
                        <Globe size={13} />
                        <span>{inGal ? "En web ✓" : "Publicar"}</span>
                      </button>
                    )}

                    <a
                      href={safeUrl(m.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="open-file-btn"
                      title="Abrir archivo original"
                    >
                      <ExternalLink size={13} />
                    </a>

                    <button
                      type="button"
                      className="delete-file-btn"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        void handleDelete(m);
                      }}
                      title="Eliminar de la biblioteca y de la web"
                      aria-label="Eliminar archivo"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="admin-card table-scroll-modern">
          <table className="data-table-modern">
            <thead>
              <tr>
                <th>Archivo</th>
                <th>Estado Web</th>
                <th>Tipo</th>
                <th>Tamaño</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => {
                const isImage = str(m.mime_type).startsWith("image/");
                const inGal = galleryIds.includes(str(m.id));
                const isCopied = copiedId === m.id;

                return (
                  <tr key={m.id} className="table-row-hover">
                    <td>
                      <Link
                        href={`/admin/media/${m.id}`}
                        className="table-link-title"
                      >
                        <strong>{str(m.title || m.original_name)}</strong>
                      </Link>
                    </td>
                    <td>
                      {isImage ? (
                        <span
                          className={`status-pill ${
                            inGal ? "status-published" : "status-draft"
                          }`}
                        >
                          {inGal ? "En Galería Oficial" : "Biblioteca"}
                        </span>
                      ) : (
                        <span className="text-slate-500 text-xs">Recurso</span>
                      )}
                    </td>
                    <td>
                      <span className="media-type-tag">
                        {str(m.mime_type)}
                      </span>
                    </td>
                    <td>{(Number(m.file_size) / 1048576).toFixed(2)} MB</td>
                    <td className="text-right">
                      <div className="row end gap-2">
                        {isImage && (
                          <button
                            className={`media-quick-pub-btn ${
                              inGal ? "is-active" : ""
                            }`}
                            onClick={async () => {
                              if (inGal) {
                                const res = await unpublishMediaFromGallery(
                                  str(m.id)
                                );
                                if (res.ok) {
                                  setGalleryIds((prev) =>
                                    prev.filter((id) => id !== str(m.id))
                                  );
                                  showToast(
                                    "Foto retirada de la galería oficial"
                                  );
                                  router.refresh();
                                }
                              } else {
                                const res = await publishMediaToGallery(
                                  str(m.id)
                                );
                                if (res.ok) {
                                  setGalleryIds((prev) => [
                                    ...prev,
                                    str(m.id),
                                  ]);
                                  showToast(
                                    "¡Foto publicada en la Galería Oficial!"
                                  );
                                  router.refresh();
                                }
                              }
                            }}
                          >
                            <Globe size={13} />
                            <span>{inGal ? "Retirar" : "Publicar"}</span>
                          </button>
                        )}
                        <button
                          className="copy-url-btn"
                          onClick={async () => {
                            await navigator.clipboard.writeText(str(m.url));
                            setCopiedId(str(m.id));
                            showToast("Enlace copiado");
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                        >
                          {isCopied ? <Check size={13} /> : <Copy size={13} />}
                        </button>
                        <button
                          type="button"
                          className="delete-file-btn"
                          onClick={() => void handleDelete(m)}
                          title="Eliminar de la biblioteca y de la web"
                          aria-label="Eliminar archivo"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
