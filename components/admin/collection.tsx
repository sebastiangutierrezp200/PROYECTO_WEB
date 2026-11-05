"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Download } from "lucide-react";
import { entities } from "@/lib/registry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveEntity } from "@/lib/actions/cms";
import { str } from "@/lib/utils";
import { can } from "@/lib/permissions";
import type { RecordData, Role } from "@/types/cms";
import { InviteUser } from "./user-tools";
export function Collection({
  entityKey,
  records,
  role,
}: {
  entityKey: string;
  records: RecordData[];
  role: Role;
}) {
  const entity = entities[entityKey];
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState("");
  const router = useRouter();
  const filtered = records.filter(
    (r) =>
      (!status || r.status === status) &&
      Object.values(r).some(
        (v) =>
          typeof v === "string" &&
          v.toLowerCase().includes(search.toLowerCase()),
      ),
  );
  function exportCsv() {
    const keys = ["email", "name", "status", "created_at"];
    const csv = [
      keys.join(","),
      ...filtered.map((r) =>
        keys
          .map(
            (k) =>
              `"${str(r[k])
                .replaceAll('"', '""')
                .replace(/^[=+@-]/, "'$&")}"`,
          )
          .join(","),
      ),
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "newsletter.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div>
      <div className="admin-heading">
        <div>
          <p className="eyebrow">LEYMAR CMS</p>
          <h1>{entity.label}</h1>
          <p>{records.length} registros</p>
        </div>
        {!entity.readOnly &&
          entityKey !== "media" &&
          can(role, entity.category || "content", "create") && (
            <Button asChild>
              <Link href={`/admin/${entityKey}/new`}>
                <Plus size={17} />
                Crear {entity.singular.toLowerCase()}
              </Link>
            </Button>
          )}
        {entityKey === "newsletter" && (
          <Button variant="outline" onClick={exportCsv}>
            <Download size={16} />
            Exportar CSV
          </Button>
        )}
      </div>
      <div className="table-tools">
        <label className="search-box">
          <Search size={18} />
          <Input
            aria-label="Buscar contenido"
            placeholder="Buscar…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        {entity.publishing && (
          <select
            className="input"
            aria-label="Filtrar estado"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Todos los estados</option>
            {["draft", "published", "scheduled", "archived"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
      </div>
      {entityKey === "users" && role === "super_admin" && <InviteUser />}
      <p role="status">{notice}</p>
      <div className="admin-card table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link href={`/admin/${entityKey}/${r.id}`}>
                    <strong>
                      {str(
                        r.title ||
                          r.display_name ||
                          r.name ||
                          r.label ||
                          r.email ||
                          r.source_path ||
                          r.original_name ||
                          r.id,
                      )}
                    </strong>
                  </Link>
                  {!!r.is_demo && <small>Demostración</small>}
                </td>
                <td>
                  <span className={`status status-${r.status || "draft"}`}>
                    {str(r.status) || "Activo"}
                  </span>
                </td>
                <td>
                  <div className="row wrap">
                    <Link
                      className="table-link"
                      href={`/admin/${entityKey}/${r.id}`}
                    >
                      Editar
                    </Link>
                    {!entity.readOnly &&
                      entityKey !== "media" &&
                      can(role, entity.category || "content", "delete") && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={async () => {
                            if (
                              !window.confirm(
                                "¿Eliminar este registro? Esta acción no se puede deshacer.",
                              )
                            )
                              return;
                            const result = await saveEntity(
                              entityKey,
                              { id: r.id },
                              "delete",
                            );
                            if (result.ok) router.refresh();
                            else
                              setNotice(result.error || "No se pudo eliminar.");
                          }}
                        >
                          Eliminar
                        </Button>
                      )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && (
          <div className="empty-state">
            No hay registros que coincidan.{" "}
            {entity.readOnly
              ? "Aparecerán aquí cuando se reciban."
              : "Crea el primero cuando tengas el contenido listo."}
          </div>
        )}
      </div>
      {entityKey === "users" && (
        <p className="muted">
          Las invitaciones se envían por Supabase Auth. Configura la plantilla
          de correo según la guía antes de invitar a tu equipo. Solo un
          superadministrador puede gestionar roles.
        </p>
      )}
    </div>
  );
}
