"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Save, Globe, Copy, Monitor, Tablet, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldControl } from "./fields";
import { BlockEditor } from "@/components/editor/block-editor";
import { entities } from "@/lib/registry";
import { saveEntity, restoreRevision } from "@/lib/actions/cms";
import { can } from "@/lib/permissions";
import { str, formatDate } from "@/lib/utils";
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
  const [notice, setNotice] = useState("");
  const [width, setWidth] = useState("100%");
  const [preview, setPreview] = useState(false);
  const [revision, setRevision] = useState(0);
  const latest = useRef(data);
  const dirty = useRef(false);
  const saving = useRef(false);
  const [hasChanges, setHasChanges] = useState(false);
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
      setNotice(
        "Se perdió la conexión. Tus cambios siguen en el editor; vuelve a guardar.",
      );
      return;
    }
    saving.current = false;
    setBusy(false);
    if (!result.ok) {
      setNotice(result.error || "No se pudo guardar.");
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
      latest.current = { ...latest.current, status: nextStatus };
      setData(latest.current);
    }
    if (result.id && !snapshot.id) {
      const next = { ...latest.current, id: result.id };
      latest.current = next;
      setData(next);
      router.replace(`/admin/${entityKey}/${result.id}`);
    }
    setNotice(
      auto
        ? "Borrador guardado automáticamente."
        : mode === "publish"
          ? "Publicado."
          : mode === "schedule"
            ? "Publicación programada."
            : mode === "unpublish"
              ? "Retirado de la web pública."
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
  return (
    <div>
      <div className="admin-heading">
        <div>
          <Link className="back-link" href={`/admin/${entityKey}`}>
            {entity.label}
          </Link>
          <h1>
            {data.id
              ? str(data.title || data.name || data.label) || entity.singular
              : `Nueva ${entity.singular.toLowerCase()}`}
          </h1>
          <p>
            {hasChanges ? "Cambios sin guardar" : str(data.status) || "Editor"}
            {entityKey === "pages" ? " · Autoguardado cada 30 segundos" : ""}
          </p>
        </div>
        <div className="row wrap">
          {entityKey === "pages" && data.id && (
            <Button variant="outline" onClick={() => setPreview(!preview)}>
              <Monitor size={16} />
              Vista previa
            </Button>
          )}
          <Button onClick={() => void save()} disabled={busy || !editable}>
            <Save size={16} />
            {busy
              ? "Guardando…"
              : entity.publishing
                ? "Guardar borrador"
                : "Guardar cambios"}
          </Button>
          {entity.publishing && publishable && (
            <Button onClick={() => void save("publish")} disabled={busy}>
              <Globe size={16} />
              Publicar
            </Button>
          )}
        </div>
      </div>
      <p role="status" className="notice">
        {notice}
      </p>
      {entityKey === "media" && data.id && (
        <MediaActions record={data} role={role} />
      )}
      <div className={preview ? "editor-with-preview" : ""}>
        <div>
          <div className="admin-card">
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
                    label: "Identificar como contenido de demostración",
                    type: "boolean",
                  }}
                  value={data.is_demo}
                  onChange={(v) => change({ ...latest.current, is_demo: v })}
                />
              )}
            </div>
          </div>
          {entityKey === "pages" && (
            <div className="admin-card">
              <h2>Contenido de la página</h2>
              <BlockEditor
                value={(data.sections || []) as Block[]}
                options={options}
                onChange={(sections) => change({ ...latest.current, sections })}
              />
            </div>
          )}
          {entity.publishing && publishable && (
            <div className="admin-card">
              <h2>Publicación</h2>
              <FieldControl
                field={{
                  key: "scheduled_at",
                  label: "Fecha y hora (zona local de este navegador)",
                  type: "datetime",
                }}
                value={data.scheduled_at}
                onChange={(v) => change({ ...latest.current, scheduled_at: v })}
              />
              <div className="row wrap">
                <Button
                  variant="outline"
                  disabled={busy || !data.scheduled_at}
                  onClick={() => void save("schedule")}
                >
                  Programar
                </Button>
                {data.id && (
                  <>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => void save("unpublish")}
                    >
                      Despublicar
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
          {!entity.readOnly && data.id && (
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
                if (result.ok) router.push(`/admin/${entityKey}/${result.id}`);
                else setNotice(result.error || "No se pudo duplicar.");
              }}
            >
              <Copy size={16} />
              Duplicar como borrador
            </Button>
          )}
          {entityKey === "pages" && revisions.length > 0 && (
            <div className="admin-card">
              <h2>Historial de revisiones</h2>
              <p>
                Restaurar cambia el borrador; la versión publicada se conserva.
              </p>
              {revisions.map((r) => (
                <div className="revision-row" key={r.id}>
                  <span>
                    {formatDate(r.created_at)} ·{" "}
                    {new Date(str(r.created_at)).toLocaleTimeString("es-CO")}
                  </span>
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
                        setNotice("Revisión restaurada como borrador.");
                        setRevision((n) => n + 1);
                        router.refresh();
                      } else setNotice(result.error || "No se pudo restaurar.");
                    }}
                  >
                    Restaurar
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
        {preview && data.id && (
          <aside className="preview-pane">
            <div className="row">
              <Button
                variant="ghost"
                onClick={() => setWidth("100%")}
                aria-label="Vista escritorio"
              >
                <Monitor />
              </Button>
              <Button
                variant="ghost"
                onClick={() => setWidth("768px")}
                aria-label="Vista tablet"
              >
                <Tablet />
              </Button>
              <Button
                variant="ghost"
                onClick={() => setWidth("390px")}
                aria-label="Vista móvil"
              >
                <Smartphone />
              </Button>
              <Link href={`/preview/${data.id}`} target="_blank">
                Abrir
              </Link>
            </div>
            <p>Vista de la última versión guardada.</p>
            <iframe
              key={revision}
              title="Previsualización privada de la página"
              src={`/preview/${data.id}`}
              style={{ width, maxWidth: "100%" }}
            />
          </aside>
        )}
      </div>
    </div>
  );
}
