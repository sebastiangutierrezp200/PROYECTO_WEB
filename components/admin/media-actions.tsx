"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { deleteMedia } from "@/lib/actions/media";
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
  const [notice, setNotice] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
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
      setNotice(
        "Archivo reemplazado. Puede tardar en actualizarse en las cachés de imágenes.",
      );
      router.refresh();
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }
  return (
    <section className="admin-card">
      <h2>Archivo multimedia</h2>
      <a
        className="text-link"
        href={safeUrl(record.url)}
        target="_blank"
        rel="noopener noreferrer"
      >
        Abrir archivo original
      </a>
      <p>
        {str(record.original_name)} ·{" "}
        {(Number(record.file_size) / 1048576).toFixed(1)} MB
      </p>
      {str(record.mime_type).startsWith("video/") && (
        <video controls preload="metadata" src={safeUrl(record.url)} />
      )}{" "}
      {str(record.mime_type).startsWith("audio/") && (
        <audio controls preload="none" src={safeUrl(record.url)} />
      )}
      <div className="row wrap">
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
              disabled={busy}
              onClick={() => {
                if (
                  window.confirm(
                    "Reemplazar actualizará este archivo en todos los lugares donde se utiliza, incluidos los publicados. ¿Continuar?",
                  )
                )
                  input.current?.click();
              }}
            >
              Reemplazar archivo
            </Button>
          </>
        )}
        {can(role, "media", "delete") && (
          <Button
            variant="destructive"
            disabled={busy}
            onClick={async () => {
              if (
                !window.confirm(
                  "¿Eliminar este archivo de la biblioteca y Storage?",
                )
              )
                return;
              setBusy(true);
              const result = await deleteMedia(str(record.id));
              setBusy(false);
              if (result.ok) router.push("/admin/media");
              else setNotice(result.error || "No se pudo eliminar.");
            }}
          >
            Eliminar archivo
          </Button>
        )}
      </div>
      <p role="status">{notice}</p>
    </section>
  );
}
