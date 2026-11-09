"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Sparkles,
  Image as ImageIcon,
  Video,
  Music,
  CheckCircle2,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { publishMediaToGallery } from "@/lib/actions/cms";

export function QuickUploadWidget() {
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleFiles(files: FileList | null) {
    if (!files?.length || busy) return;
    setBusy(true);
    let uploaded = 0;
    try {
      const client = supabaseBrowser();
      for (const file of Array.from(files)) {
        setStatus(`Subiendo y publicando "${file.name}"…`);
        const metadata = { name: file.name, mime: file.type, size: file.size };
        const signRes = await fetch("/api/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ step: "sign", ...metadata }),
        });
        const signed = await signRes.json();
        if (!signRes.ok) throw new Error(signed.error);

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
        if (!completeRes.ok) throw new Error(result.error);

        if (
          (file.type.startsWith("image/") ||
            file.type.startsWith("video/") ||
            file.type.startsWith("audio/")) &&
          result.id
        ) {
          await publishMediaToGallery(result.id);
        }
        uploaded++;
      }
      setStatus(
        `¡${uploaded} archivo(s) subidos y publicados en la web oficial!`,
      );
      router.refresh();
      setTimeout(() => setStatus(null), 5000);
    } catch (e) {
      setStatus(`Error: ${(e as Error).message}`);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div
      className={`luminous-express-dropzone ${dragging ? "is-dragging" : ""} ${
        busy ? "is-busy" : ""
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,audio/mpeg,audio/wav"
        onChange={(e) => void handleFiles(e.target.files)}
      />

      <div className="express-drop-left">
        <div className="express-orb-icon">
          <Upload size={26} />
          <span className="express-orb-ring" />
        </div>
        <div className="express-drop-copy">
          <div className="express-pill-tag">
            <Sparkles size={12} />
            <span>PUBLICACIÓN EXPRESS EN 1 CLIC</span>
          </div>
          <h3>
            {busy
              ? "Subiendo y publicando en vivo…"
              : "Arrastra aquí una Foto, Video o Canción para subirla al instante"}
          </h3>
          <p>
            Las fotos y videos que sueltes aquí se publican automáticamente en tu Galería y sección de Videos oficial.
          </p>
        </div>
      </div>

      <div className="express-drop-right">
        <div className="express-format-badges">
          <span className="fmt-chip fmt-photo">
            <ImageIcon size={13} /> Fotos HD
          </span>
          <span className="fmt-chip fmt-video">
            <Video size={13} /> Videos MP4
          </span>
          <span className="fmt-chip fmt-audio">
            <Music size={13} /> Audio MP3
          </span>
        </div>
        <button type="button" className="express-upload-cta" disabled={busy}>
          <Upload size={15} />
          <span>{busy ? "Cargando…" : "Elegir archivo"}</span>
        </button>
      </div>

      {status && (
        <div
          className="express-status-toast"
          onClick={(e) => e.stopPropagation()}
        >
          <CheckCircle2 size={15} />
          <span>{status}</span>
        </div>
      )}
    </div>
  );
}
