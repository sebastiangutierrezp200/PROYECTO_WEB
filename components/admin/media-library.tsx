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
  Plus,
  Trash2,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { str, safeUrl } from "@/lib/utils";
import type { RecordData } from "@/types/cms";

export function MediaLibrary({ records }: { records: RecordData[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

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
        count++;
      }
      showToast(`¡${count} archivo(s) guardados con éxito en la biblioteca!`);
    } catch (e) {
      showToast(`${count} archivos guardados. ${(e as Error).message}`, "error");
    } finally {
      setBusy(false);
      router.refresh();
      if (picker.current) picker.current.value = "";
    }
  }

  const filtered = records.filter(
    (m) =>
      (!filter || str(m.mime_type).startsWith(filter)) &&
      `${m.title} ${m.original_name} ${m.alt_text}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  const getFileCategoryIcon = (mime: string) => {
    if (mime.startsWith("image/")) return null;
    if (mime.startsWith("audio/")) return Music;
    if (mime.startsWith("video/")) return Video;
    return FileText;
  };

  return (
    <div className="media-view-container">
      {/* Toast */}
      {toast && (
        <div className={`collection-toast toast-${toast.type}`}>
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
            Sube y administra imágenes de portada, fragmentos de audio, videos y documentos.
          </p>
        </div>

        <div className="collection-header-actions">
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
          <h3>Arrastra tus archivos aquí o haz clic para examinar</h3>
          <p>
            Imágenes hasta 10 MB · Videos hasta 100 MB · Audios y documentos hasta 20 MB
          </p>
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
            <button onClick={() => setSearch("")} className="search-clear-btn">
              ×
            </button>
          )}
        </div>

        <div className="status-filter-pills">
          <button
            className={`filter-pill ${filter === "" ? "active" : ""}`}
            onClick={() => setFilter("")}
          >
            Todos <span className="pill-count">{records.length}</span>
          </button>
          <button
            className={`filter-pill ${filter === "image/" ? "active" : ""}`}
            onClick={() => setFilter("image/")}
          >
            Imágenes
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

            return (
              <article className="media-card-modern" key={m.id}>
                <Link href={`/admin/media/${m.id}`} className="media-thumb-link">
                  <div className="media-thumb-container">
                    {isImage ? (
                      <Image
                        src={safeUrl(m.url)}
                        alt={str(m.alt_text || m.title)}
                        fill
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
                  </div>
                </Link>

                <div className="media-card-info">
                  <strong className="media-card-title truncate" title={str(m.title || m.original_name)}>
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

                    <a
                      href={safeUrl(m.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="open-file-btn"
                      title="Abrir archivo original"
                    >
                      <ExternalLink size={13} />
                    </a>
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
                <th>Tipo</th>
                <th>Tamaño</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => {
                const isCopied = copiedId === m.id;
                return (
                  <tr key={m.id}>
                    <td>
                      <Link href={`/admin/media/${m.id}`} className="table-item-title-link">
                        <strong>{str(m.title || m.original_name)}</strong>
                      </Link>
                    </td>
                    <td>
                      <span className="meta-tag">{str(m.mime_type)}</span>
                    </td>
                    <td>
                      <span className="text-slate-500 text-xs">
                        {(Number(m.file_size) / 1048576).toFixed(2)} MB
                      </span>
                    </td>
                    <td>
                      <div className="table-actions-cell">
                        <button
                          className={`action-btn-pill ${isCopied ? "live-pill" : "edit-pill"}`}
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(str(m.url));
                              setCopiedId(str(m.id));
                              showToast("URL copiada");
                              setTimeout(() => setCopiedId(null), 2500);
                            } catch {
                              showToast("Error copiando", "error");
                            }
                          }}
                        >
                          {isCopied ? <Check size={13} /> : <Copy size={13} />}
                          <span>{isCopied ? "Copiado" : "Copiar URL"}</span>
                        </button>
                        <a
                          href={safeUrl(m.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="action-btn-pill"
                        >
                          <ExternalLink size={13} />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty State */}
      {!filtered.length && (
        <div className="collection-empty-state">
          <div className="empty-icon-circle">
            <Upload size={32} />
          </div>
          <h3>La biblioteca de medios está lista</h3>
          <p>
            {search
              ? "No hay archivos que coincidan con la búsqueda."
              : "Sube imágenes, portadas de discos, videos y canciones para usarlas en todo el sitio web."}
          </p>
          <Button onClick={() => picker.current?.click()} className="btn-primary-glow">
            <Upload size={16} />
            <span>Subir tus primeros archivos</span>
          </Button>
        </div>
      )}
    </div>
  );
}
