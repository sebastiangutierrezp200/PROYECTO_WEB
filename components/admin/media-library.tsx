"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, Grid2X2, List, File, Copy } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { str, safeUrl } from "@/lib/utils";
import type { RecordData } from "@/types/cms";
export function MediaLibrary({ records }: { records: RecordData[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [view, setView] = useState("grid");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const router = useRouter();
  async function upload(files: FileList | null) {
    if (!files || busy) return;
    setBusy(true);
    let count = 0;
    try {
      const client = supabaseBrowser();
      for (const file of Array.from(files)) {
        setNotice(`Subiendo ${file.name}…`);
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
      setNotice(`${count} archivos guardados en la biblioteca.`);
    } catch (e) {
      setNotice(`${count} archivos guardados. ${(e as Error).message}`);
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
  return (
    <>
      <div className="admin-heading">
        <div>
          <p className="eyebrow">BIBLIOTECA</p>
          <h1>Media</h1>
          <p>Imágenes, videos, audio y documentos.</p>
        </div>
        <Button onClick={() => picker.current?.click()} disabled={busy}>
          <Upload size={16} />
          Subir archivos
        </Button>
      </div>
      <input
        ref={picker}
        type="file"
        multiple
        hidden
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,audio/mpeg,audio/wav,audio/ogg,application/pdf"
        onChange={(e) => void upload(e.target.files)}
      />
      <div
        className="upload-zone"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void upload(e.dataTransfer.files);
        }}
      >
        <Upload />
        <p>Arrastra tus archivos aquí o utiliza «Subir archivos».</p>
        <small>Imágenes: 10 MB · Video: 100 MB · Audio y PDF: 20 MB</small>
      </div>
      <p role="status">{notice}</p>
      <div className="table-tools">
        <Input
          aria-label="Buscar archivos"
          placeholder="Buscar archivos…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Tipo de archivo"
          className="input"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Todos los archivos</option>
          <option value="image/">Imágenes</option>
          <option value="video/">Videos</option>
          <option value="audio/">Audio</option>
          <option value="application/">Documentos</option>
        </select>
        <Button
          variant="ghost"
          aria-label="Cuadrícula"
          onClick={() => setView("grid")}
        >
          <Grid2X2 />
        </Button>
        <Button
          variant="ghost"
          aria-label="Lista"
          onClick={() => setView("list")}
        >
          <List />
        </Button>
      </div>
      <div className={`media-library media-${view}`}>
        {filtered.map((m) => (
          <article className="admin-card media-item" key={m.id}>
            <Link href={`/admin/media/${m.id}`}>
              <div className="media-thumb">
                {str(m.mime_type).startsWith("image/") ? (
                  <Image
                    src={safeUrl(m.url)}
                    alt={str(m.alt_text)}
                    fill
                    sizes="250px"
                  />
                ) : (
                  <File size={44} />
                )}
              </div>
              <strong>{str(m.title || m.original_name)}</strong>
            </Link>
            <small>
              {str(m.mime_type)} · {(Number(m.file_size) / 1048576).toFixed(1)}{" "}
              MB
            </small>
            <div className="row">
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(str(m.url));
                    setNotice("URL copiada.");
                  } catch {
                    setNotice(
                      "No se pudo copiar. Abre el archivo para copiar su dirección.",
                    );
                  }
                }}
              >
                <Copy size={14} />
                URL
              </Button>
              <a
                href={safeUrl(m.url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver archivo
              </a>
            </div>
          </article>
        ))}
      </div>
      {!records.length && (
        <p className="empty-state">
          La biblioteca está lista para tus primeros archivos.
        </p>
      )}
    </>
  );
}
