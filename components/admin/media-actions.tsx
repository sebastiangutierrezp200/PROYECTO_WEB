"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Globe,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Trash2,
  RefreshCw,
  FileImage,
  Layers,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { deleteMedia } from "@/lib/actions/media";
import {
  publishMediaToGallery,
  unpublishMediaFromGallery,
} from "@/lib/actions/cms";
import { can } from "@/lib/permissions";
import { safeUrl, str } from "@/lib/utils";
import type { RecordData, Role } from "@/types/cms";

export function MediaActions({
  record,
  role,
}: {
  record: RecordData;
  role: Role;
}) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [inGallery, setInGallery] = useState<boolean>(Boolean(record.in_gallery));
  const [notice, setNotice] = useState<{
    text: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const isImage = str(record.mime_type).startsWith("image/");
  const isVideo = str(record.mime_type).startsWith("video/");
  const isAudio = str(record.mime_type).startsWith("audio/");

  const showNotice = (
    text: string,
    type: "success" | "error" | "info" = "success"
  ) => {
    setNotice({ text, type });
    setTimeout(() => setNotice(null), 5000);
  };

  const copyUrl = async () => {
    if (!record.url) return;
    try {
      await navigator.clipboard.writeText(str(record.url));
      setCopied(true);
      showNotice("URL copiada al portapapeles", "info");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  async function handlePublish() {
    setBusy(true);
    try {
      const res = await publishMediaToGallery(str(record.id), {
        caption: str(record.caption || record.title),
      });
      if (res.ok) {
        setInGallery(true);
        showNotice(
          "¡Fotografía publicada con éxito en la Galería Oficial!",
          "success"
        );
        router.refresh();
      } else {
        showNotice(res.error || "No se pudo publicar en la galería.", "error");
      }
    } catch (e) {
      showNotice((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleUnpublish() {
    setBusy(true);
    try {
      const res = await unpublishMediaFromGallery(str(record.id));
      if (res.ok) {
        setInGallery(false);
        showNotice("Fotografía retirada de la galería pública.", "info");
        router.refresh();
      } else {
        showNotice(res.error || "No se pudo retirar de la galería.", "error");
      }
    } catch (e) {
      showNotice((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function replace(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const payload = { id: record.id, mime: file.type, size: file.size };
      const response = await fetch("/api/media/replace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, step: "sign" }),
      });
      const signed = await response.json();
      if (!response.ok) throw new Error(signed.error);
      const db = supabaseBrowser();
      const { error } = await db.storage
        .from(signed.bucket)
        .uploadToSignedUrl(signed.path, signed.token, file, {
          contentType: file.type,
        });
      if (error) throw error;
      const complete = await fetch("/api/media/replace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, step: "complete" }),
      });
      const result = await complete.json();
      if (!complete.ok) throw new Error(result.error);
      showNotice(
        "Archivo reemplazado. Se actualizará en la web automáticamente.",
        "success"
      );
      router.refresh();
    } catch (e) {
      showNotice((e as Error).message, "error");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="media-management-hub">
      {notice && (
        <div className={`media-notice-pill notice-${notice.type}`}>
          <Sparkles size={15} />
          <span>{notice.text}</span>
        </div>
      )}

      {/* Official Website Publishing Panel (for images, videos & audio) */}
      {(isImage || isVideo || isAudio) && (
        <div className="media-publishing-card">
          <div className="media-publishing-header">
            <div className="media-publishing-status">
              <span
                className={`gallery-status-indicator ${
                  inGallery ? "is-live" : "is-idle"
                }`}
              >
                <span className="dot-pulse"></span>
                {inGallery
                  ? isVideo
                    ? "Publicado en Videos Oficiales"
                    : isAudio
                      ? "Publicado en Música Oficial"
                      : "Publicada en la Galería Oficial"
                  : "Guardado en Biblioteca (Sin publicar en la web)"}
              </span>
              <p className="media-publishing-desc">
                {inGallery
                  ? isVideo
                    ? "Este video está visible en vivo en la sección de Videos Oficiales de la web."
                    : isAudio
                      ? "Este audio está disponible en vivo en el reproductor de la sección de Música oficial."
                      : "Esta fotografía está visible en vivo para los visitantes en la sección de Galería oficial."
                  : isVideo
                    ? "Publica este video para que aparezca inmediatamente como una tarjeta en la sección de Videos Oficiales."
                    : isAudio
                      ? "Publica este audio para que aparezca inmediatamente en la sección de Música de Leymar."
                      : "Publica esta foto para que aparezca inmediatamente como una tarjeta en la Galería Oficial de Leymar."}
              </p>
            </div>

            <div className="media-publishing-actions">
              {inGallery ? (
                <>
                  <Link
                    href={isVideo ? "/videos" : isAudio ? "/musica" : "/galeria"}
                    target="_blank"
                    className="btn-view-live"
                  >
                    <ExternalLink size={15} />
                    <span>Ver en la web oficial</span>
                  </Link>
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={handleUnpublish}
                    className="btn-remove-gallery"
                  >
                    {isVideo
                      ? "Retirar de Videos"
                      : isAudio
                        ? "Retirar de Música"
                        : "Retirar de Galería"}
                  </Button>
                </>
              ) : (
                <Button
                  onClick={handlePublish}
                  disabled={busy}
                  className="btn-publish-glow"
                >
                  <Globe size={16} />
                  <span>
                    {busy
                      ? "Publicando…"
                      : isVideo
                        ? "Publicar en Videos Oficiales"
                        : isAudio
                          ? "Publicar en Música Oficial"
                          : "Publicar en Galería Oficial"}
                  </span>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* File Overview Card */}
      <div className="media-file-card">
        <div className="media-preview-box">
          {isImage && safeUrl(record.url) && (
            <div className="media-image-preview-wrapper">
              <Image
                src={safeUrl(record.url)}
                alt={str(record.alt_text || record.title)}
                width={800}
                height={600}
                unoptimized
                className="media-image-display"
              />
            </div>
          )}

          {isVideo && safeUrl(record.url) && (
            <div className="media-video-preview-wrapper">
              <video
                controls
                preload="metadata"
                src={safeUrl(record.url)}
                className="media-video-display"
              />
            </div>
          )}

          {isAudio && safeUrl(record.url) && (
            <div className="media-audio-preview-wrapper">
              <audio
                controls
                preload="none"
                src={safeUrl(record.url)}
                className="media-audio-display"
              />
            </div>
          )}
        </div>

        <div className="media-meta-details">
          <div className="media-meta-info">
            <span className="media-filename">{str(record.original_name)}</span>
            <span className="media-filesize">
              {(Number(record.file_size) / 1048576).toFixed(2)} MB ·{" "}
              {str(record.mime_type)}
            </span>
          </div>

          <div className="media-button-row">
            <Button
              variant="outline"
              size="sm"
              onClick={copyUrl}
              className="btn-media-tool"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? "Copiada" : "Copiar URL directa"}</span>
            </Button>

            <a
              href={safeUrl(record.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-media-tool-link"
            >
              <Eye size={14} />
              <span>Abrir original</span>
            </a>

            {can(role, "media", "update") && (
              <>
                <input
                  type="file"
                  hidden
                  ref={input}
                  accept={str(record.mime_type)}
                  onChange={(e) => void replace(e.target.files?.[0])}
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Reemplazar actualizará este archivo en todos los lugares donde se utiliza. ¿Continuar?"
                      )
                    )
                      input.current?.click();
                  }}
                  className="btn-media-tool"
                >
                  <RefreshCw size={14} />
                  <span>Reemplazar</span>
                </Button>
              </>
            )}

            {can(role, "media", "delete") && (
              <Button
                variant="destructive"
                size="sm"
                disabled={busy}
                onClick={async () => {
                  if (
                    !window.confirm(
                      "¿Eliminar este archivo de la biblioteca y Storage?"
                    )
                  )
                    return;
                  setBusy(true);
                  const result = await deleteMedia(str(record.id));
                  setBusy(false);
                  if (result.ok) {
                    router.refresh();
                    router.push("/admin/media");
                  } else
                    showNotice(
                      result.error || "No se pudo eliminar.",
                      "error"
                    );
                }}
                className="btn-media-delete"
              >
                <Trash2 size={14} />
                <span>Eliminar</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
