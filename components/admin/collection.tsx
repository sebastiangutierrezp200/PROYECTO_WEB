"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Download,
  LayoutGrid,
  List,
  Sparkles,
  Trash2,
  Edit3,
  Globe,
  Radio,
  Music,
  Video,
  Calendar,
  Layers,
  ArrowUpRight,
  Filter,
} from "lucide-react";
import { entities } from "@/lib/registry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveEntity } from "@/lib/actions/cms";
import { str, safeUrl } from "@/lib/utils";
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
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"cards" | "table">(
    ["music", "videos", "events", "galleries"].includes(entityKey) ? "cards" : "table"
  );
  const [notice, setNotice] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const router = useRouter();

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setNotice({ text, type });
    setTimeout(() => setNotice(null), 4000);
  };

  const filtered = records.filter((r) => {
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published" && r.status === "published") ||
      (statusFilter === "draft" && r.status !== "published");

    const matchesSearch = Object.values(r).some(
      (v) => typeof v === "string" && v.toLowerCase().includes(search.toLowerCase())
    );

    return matchesStatus && matchesSearch;
  });

  const publishedCount = records.filter((r) => r.status === "published").length;
  const draftCount = records.length - publishedCount;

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
    a.download = `${entityKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Archivo CSV exportado con éxito");
  }

  const getItemImage = (r: RecordData): string | null => {
    return (
      (r.cover_url as string) ||
      (r.thumbnail_url as string) ||
      (r.poster_url as string) ||
      (r.avatar_url as string) ||
      null
    );
  };

  const getEntityIcon = () => {
    switch (entityKey) {
      case "music":
        return Music;
      case "videos":
        return Video;
      case "events":
        return Calendar;
      default:
        return Layers;
    }
  };

  const EntityIcon = getEntityIcon();

  return (
    <div className="collection-view-container">
      {/* Toast Notification */}
      {notice && (
        <div className={`collection-toast toast-${notice.type}`}>
          <Sparkles size={16} />
          <span>{notice.text}</span>
        </div>
      )}

      {/* Header Row */}
      <div className="collection-header">
        <div className="collection-header-left">
          <div className="collection-badge-chip">
            <EntityIcon size={14} className="text-fuchsia-500" />
            <span>MÓDULO EDITORIAL</span>
          </div>
          <h1 className="collection-title">{entity.label}</h1>
          <p className="collection-subtitle">
            Administra, organiza y publica tus {entity.label.toLowerCase()} en tiempo real.
          </p>
        </div>

        <div className="collection-header-actions">
          {entityKey === "newsletter" && (
            <Button variant="outline" onClick={exportCsv} className="btn-secondary-modern">
              <Download size={15} />
              Exportar CSV
            </Button>
          )}

          {!entity.readOnly &&
            entityKey !== "media" &&
            can(role, entity.category || "content", "create") && (
              <Button asChild className="btn-primary-glow">
                <Link href={`/admin/${entityKey}/new`}>
                  <Plus size={16} />
                  <span>Crear {entity.singular.toLowerCase()}</span>
                </Link>
              </Button>
            )}
        </div>
      </div>

      {/* Modern Filter & View Controls */}
      <div className="collection-control-bar">
        {/* Search */}
        <div className="collection-search-wrap">
          <Search size={16} className="search-icon" />
          <Input
            aria-label="Buscar contenido"
            placeholder={`Buscar en ${entity.label.toLowerCase()}…`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="collection-search-input"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="search-clear-btn"
              title="Limpiar búsqueda"
            >
              ×
            </button>
          )}
        </div>

        {/* Status Filter Tabs */}
        {entity.publishing && (
          <div className="status-filter-pills">
            <button
              className={`filter-pill ${statusFilter === "all" ? "active" : ""}`}
              onClick={() => setStatusFilter("all")}
            >
              Todos <span className="pill-count">{records.length}</span>
            </button>
            <button
              className={`filter-pill ${statusFilter === "published" ? "active" : ""}`}
              onClick={() => setStatusFilter("published")}
            >
              <span className="dot-indicator dot-published"></span>
              Publicados <span className="pill-count">{publishedCount}</span>
            </button>
            <button
              className={`filter-pill ${statusFilter === "draft" ? "active" : ""}`}
              onClick={() => setStatusFilter("draft")}
            >
              <span className="dot-indicator dot-draft"></span>
              Borradores <span className="pill-count">{draftCount}</span>
            </button>
          </div>
        )}

        {/* View Switcher */}
        <div className="view-mode-toggle">
          <button
            className={`toggle-btn ${viewMode === "cards" ? "active" : ""}`}
            onClick={() => setViewMode("cards")}
            title="Vista en tarjetas"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            className={`toggle-btn ${viewMode === "table" ? "active" : ""}`}
            onClick={() => setViewMode("table")}
            title="Vista en tabla"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {entityKey === "users" && role === "super_admin" && <InviteUser />}

      {/* Content Rendering: Card View vs Table View */}
      {viewMode === "cards" ? (
        <div className="collection-cards-grid">
          {filtered.map((r) => {
            const img = getItemImage(r);
            const title = str(
              r.title ||
                r.display_name ||
                r.name ||
                r.label ||
                r.email ||
                r.source_path ||
                r.original_name ||
                r.id,
            );
            const isPublished = r.status === "published";

            return (
              <div key={r.id} className="collection-media-card">
                {/* Card Artwork / Preview */}
                <div className="card-artwork-wrap">
                  {img ? (
                    <Image
                      src={safeUrl(img)}
                      alt={title}
                      fill
                      className="card-artwork-img"
                      sizes="(max-width: 768px) 100vw, 300px"
                    />
                  ) : (
                    <div className="card-artwork-placeholder">
                      <EntityIcon size={36} className="text-slate-400" />
                    </div>
                  )}

                  {/* Status Overlay Badge */}
                  <div className="card-badge-overlay">
                    <span className={`status-badge-modern badge-${r.status || "draft"}`}>
                      <span className="badge-glow-dot"></span>
                      {r.status === "published"
                        ? "Publicado"
                        : r.status === "scheduled"
                          ? "Programado"
                          : "Borrador"}
                    </span>
                    {!!r.is_demo && <span className="badge-demo">Demo</span>}
                  </div>
                </div>

                {/* Card Info */}
                <div className="card-body-content">
                  <h3 className="card-item-title" title={title}>
                    {title}
                  </h3>
                  <div className="card-item-meta">
                    {Boolean(r.release_type) && <span className="meta-tag">{str(r.release_type)}</span>}
                    {Boolean(r.platform) && <span className="meta-tag">{str(r.platform)}</span>}
                    {Boolean(r.venue) && <span className="meta-tag">{str(r.venue)}</span>}
                    {Boolean(r.role) && <span className="meta-tag">{str(r.role)}</span>}
                  </div>

                  {/* Card Actions Footer */}
                  <div className="card-actions-footer">
                    <Link
                      href={`/admin/${entityKey}/${r.id}`}
                      className="card-action-btn edit-btn"
                    >
                      <Edit3 size={14} />
                      <span>Editar</span>
                    </Link>

                    {entity.publishing && (
                      <button
                        className={`card-action-btn publish-toggle-btn ${
                          isPublished ? "is-live" : "is-draft"
                        }`}
                        disabled={publishingId === str(r.id)}
                        onClick={async () => {
                          const recordId = str(r.id);
                          setPublishingId(recordId);
                          const nextMode = isPublished ? "save" : "publish";
                          const res = await saveEntity(
                            entityKey,
                            { ...r, status: nextMode === "publish" ? "published" : "draft" },
                            nextMode
                          );
                          setPublishingId(null);
                          if (res.ok) {
                            showToast(
                              nextMode === "publish"
                                ? "¡Publicado en vivo con éxito!"
                                : "Cambiado a borrador"
                            );
                            router.refresh();
                          } else {
                            showToast(res.error || "No se pudo actualizar", "error");
                          }
                        }}
                      >
                        <Globe size={13} />
                        <span>
                          {publishingId === str(r.id)
                            ? "Guardando…"
                            : isPublished
                              ? "En vivo"
                              : "Publicar"}
                        </span>
                      </button>
                    )}

                    {!entity.readOnly &&
                      entityKey !== "media" &&
                      can(role, entity.category || "content", "delete") && (
                        <button
                          className="card-action-btn delete-btn"
                          title="Eliminar"
                          onClick={async () => {
                            if (
                              !window.confirm(
                                `¿Eliminar "${title}"? Esta acción no se puede deshacer.`
                              )
                            )
                              return;
                            const result = await saveEntity(
                              entityKey,
                              { id: r.id },
                              "delete"
                            );
                            if (result.ok) {
                              showToast("Registro eliminado");
                              router.refresh();
                            } else {
                              showToast(result.error || "Error al eliminar", "error");
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Modern Table View */
        <div className="admin-card table-scroll-modern">
          <table className="data-table-modern">
            <thead>
              <tr>
                <th>Elemento</th>
                <th>Tipo / Detalles</th>
                <th>Estado</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const title = str(
                  r.title ||
                    r.display_name ||
                    r.name ||
                    r.label ||
                    r.email ||
                    r.source_path ||
                    r.original_name ||
                    r.id,
                );
                const isPublished = r.status === "published";

                return (
                  <tr key={r.id}>
                    <td>
                      <div className="table-item-cell">
                        <Link
                          href={`/admin/${entityKey}/${r.id}`}
                          className="table-item-title-link"
                        >
                          <strong>{title}</strong>
                        </Link>
                        {!!r.is_demo && <span className="badge-demo">Demo</span>}
                      </div>
                    </td>
                    <td>
                      <span className="table-meta-text">
                        {str(r.release_type || r.platform || r.venue || r.role || "—")}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge-modern badge-${r.status || "draft"}`}>
                        <span className="badge-glow-dot"></span>
                        {r.status === "published"
                          ? "Publicado"
                          : r.status === "scheduled"
                            ? "Programado"
                            : "Borrador"}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions-cell">
                        <Link
                          className="action-btn-pill edit-pill"
                          href={`/admin/${entityKey}/${r.id}`}
                        >
                          <Edit3 size={13} />
                          <span>Editar</span>
                        </Link>

                        {entity.publishing && (
                          <button
                            className={`action-btn-pill ${
                              isPublished ? "live-pill" : "publish-pill"
                            }`}
                            disabled={publishingId === str(r.id)}
                            onClick={async () => {
                              const recordId = str(r.id);
                              setPublishingId(recordId);
                              const nextMode = isPublished ? "save" : "publish";
                              const res = await saveEntity(
                                entityKey,
                                {
                                  ...r,
                                  status: nextMode === "publish" ? "published" : "draft",
                                },
                                nextMode
                              );
                              setPublishingId(null);
                              if (res.ok) {
                                showToast(
                                  nextMode === "publish"
                                    ? "¡Publicado en vivo!"
                                    : "Borrador guardado"
                                );
                                router.refresh();
                              } else {
                                showToast(res.error || "Error al actualizar", "error");
                              }
                            }}
                          >
                            <Globe size={13} />
                            <span>{isPublished ? "En vivo" : "Publicar"}</span>
                          </button>
                        )}

                        {!entity.readOnly &&
                          entityKey !== "media" &&
                          can(role, entity.category || "content", "delete") && (
                            <button
                              className="action-btn-pill delete-pill"
                              title="Eliminar"
                              onClick={async () => {
                                if (
                                  !window.confirm(
                                    `¿Eliminar "${title}"? Esta acción no se puede deshacer.`
                                  )
                                )
                                  return;
                                const result = await saveEntity(
                                  entityKey,
                                  { id: r.id },
                                  "delete"
                                );
                                if (result.ok) {
                                  showToast("Registro eliminado");
                                  router.refresh();
                                } else {
                                  showToast(result.error || "No se pudo eliminar", "error");
                                }
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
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
            <EntityIcon size={32} />
          </div>
          <h3>No hay registros {search ? "con ese término" : "todavía"}</h3>
          <p>
            {search
              ? "Prueba buscando con otra palabra clave o limpia el filtro."
              : `Comienza añadiendo tu primer ${entity.singular.toLowerCase()} para enriquecer tu sitio web.`}
          </p>
          {!search &&
            !entity.readOnly &&
            entityKey !== "media" &&
            can(role, entity.category || "content", "create") && (
              <Button asChild className="btn-primary-glow">
                <Link href={`/admin/${entityKey}/new`}>
                  <Plus size={16} />
                  <span>Crear {entity.singular.toLowerCase()}</span>
                </Link>
              </Button>
            )}
        </div>
      )}
    </div>
  );
}
