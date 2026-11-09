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
  Music,
  Video,
  Calendar,
  Layers,
  ExternalLink,
  Play,
  Images,
  Headphones,
  CheckCircle2,
  Clock,
  Share2,
  Mail,
  Send,
  Phone,
  Check,
} from "lucide-react";
import { entities } from "@/lib/registry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveEntity } from "@/lib/actions/cms";
import { str, safeUrl, formatDate } from "@/lib/utils";
import { can } from "@/lib/permissions";
import type { RecordData, Role } from "@/types/cms";
import { InviteUser } from "./user-tools";

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

const PUBLIC_PATHS: Record<string, string> = {
  music: "/musica",
  tracks: "/musica",
  videos: "/videos",
  events: "/conciertos",
  galleries: "/galeria",
  press: "/prensa",
  social: "/",
  messages: "/contacto",
};

const MODULE_ACCENTS: Record<string, string> = {
  music: "banner-accent-rose",
  tracks: "banner-accent-fuchsia",
  videos: "banner-accent-indigo",
  events: "banner-accent-emerald",
  galleries: "banner-accent-violet",
  social: "banner-accent-rose",
  messages: "banner-accent-indigo",
};

const SOCIAL_PRESETS = [
  {
    platform: "instagram",
    label: "Instagram Oficial",
    placeholder: "https://instagram.com/leymar...",
    gradient: "linear-gradient(135deg, #f43f5e, #d946ef, #f59e0b)",
    badge: "Red Principal",
  },
  {
    platform: "spotify",
    label: "Spotify Artista",
    placeholder: "https://open.spotify.com/artist/...",
    gradient: "linear-gradient(135deg, #10b981, #059669)",
    badge: "Streaming",
  },
  {
    platform: "youtube",
    label: "Canal de YouTube",
    placeholder: "https://youtube.com/@leymar...",
    gradient: "linear-gradient(135deg, #ef4444, #b91c1c)",
    badge: "Videoclips",
  },
  {
    platform: "tiktok",
    label: "TikTok Oficial",
    placeholder: "https://tiktok.com/@leymar...",
    gradient: "linear-gradient(135deg, #0f172a, #ec4899, #06b6d4)",
    badge: "Viral",
  },
  {
    platform: "apple_music",
    label: "Apple Music",
    placeholder: "https://music.apple.com/artist/...",
    gradient: "linear-gradient(135deg, #fb7185, #e11d48)",
    badge: "Streaming",
  },
  {
    platform: "facebook",
    label: "Facebook / Comunidad",
    placeholder: "https://facebook.com/leymar...",
    gradient: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
    badge: "Comunidad",
  },
];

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
    [
      "music",
      "tracks",
      "videos",
      "events",
      "galleries",
      "press",
      "pages",
      "social",
      "messages",
    ].includes(entityKey)
      ? "cards"
      : "table",
  );
  const [notice, setNotice] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [socialDrafts, setSocialDrafts] = useState<Record<string, string>>({});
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
      (v) =>
        typeof v === "string" && v.toLowerCase().includes(search.toLowerCase()),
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
    const direct =
      (r.cover_url as string) ||
      (r.thumbnail_url as string) ||
      (r.poster_url as string) ||
      (r.image_url as string) ||
      (r.avatar_url as string) ||
      null;
    if (direct) return direct;
    if (entityKey === "videos") {
      const ytId = extractYouTubeId(str(r.video_url || r.embed_url));
      if (ytId) return `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
    }
    return null;
  };

  const getEntityIcon = () => {
    switch (entityKey) {
      case "music":
        return Music;
      case "tracks":
        return Headphones;
      case "videos":
        return Video;
      case "events":
        return Calendar;
      case "galleries":
        return Images;
      case "social":
        return Share2;
      case "messages":
        return Mail;
      default:
        return Layers;
    }
  };

  const EntityIcon = getEntityIcon();
  const publicPath = PUBLIC_PATHS[entityKey];
  const bannerClass = MODULE_ACCENTS[entityKey] || "banner-accent-rose";

  // Dedicated Interactive Studio for Social Media (/admin/social)
  if (entityKey === "social") {
    return (
      <div className="collection-view-container">
        {notice && (
          <div className={`collection-toast toast-${notice.type}`}>
            <Sparkles size={16} />
            <span>{notice.text}</span>
          </div>
        )}

        <div className="collection-hero-banner banner-accent-rose">
          <div className="collection-hero-left">
            <div className="collection-floating-icon-box">
              <Share2 size={28} />
            </div>
            <div className="collection-hero-copy">
              <div className="collection-badge-chip">
                <Sparkles size={13} />
                <span>CONEXIÓN CON TUS FANS · REDES OFICIALES</span>
              </div>
              <h1 className="collection-title">Redes Sociales & Plataformas</h1>
              <p className="collection-subtitle">
                Pega los enlaces de tu Instagram, Spotify, YouTube o TikTok aquí mismo y actívalos en 1 clic en toda tu web.
              </p>
              <div className="collection-live-stats-row">
                <span className="mini-stat-pill is-live">
                  <CheckCircle2 size={13} />
                  <strong>
                    {records.filter((r) => r.enabled !== false).length}
                  </strong>{" "}
                  redes activas en la web
                </span>
              </div>
            </div>
          </div>

          <div className="collection-header-actions">
            <Link
              href="/"
              target="_blank"
              className="btn-secondary-outline"
              style={{ textDecoration: "none" }}
            >
              <ExternalLink size={15} />
              <span>Ver en la web</span>
            </Link>
            <Button asChild className="btn-primary-glow">
              <Link href="/admin/social/new">
                <Plus size={17} />
                <span>Otra red personalizada</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Interactive 6-Platform Quick Connect Grid */}
        <div className="social-studio-grid">
          {SOCIAL_PRESETS.map((preset, idx) => {
            const existing = records.find(
              (r) =>
                str(r.platform).toLowerCase() === preset.platform.toLowerCase(),
            );
            const currentUrl =
              socialDrafts[preset.platform] !== undefined
                ? socialDrafts[preset.platform]
                : str(existing?.url || "");
            const isEnabled = existing ? Boolean(existing.enabled) : false;

            return (
              <div
                key={preset.platform}
                className={`social-studio-card ${
                  existing && isEnabled ? "is-connected" : ""
                }`}
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className="social-card-top">
                  <div
                    className="social-brand-orb"
                    style={{ background: preset.gradient }}
                  >
                    <Share2 size={22} />
                  </div>
                  <div className="social-brand-titles">
                    <span className="social-brand-tag">{preset.badge}</span>
                    <h3>{preset.label}</h3>
                  </div>
                  <span
                    className={`social-live-chip ${
                      existing && isEnabled ? "active" : ""
                    }`}
                  >
                    {existing && isEnabled ? "● En vivo" : "Sin conectar"}
                  </span>
                </div>

                <div className="social-card-input-wrap">
                  <Input
                    value={currentUrl}
                    placeholder={preset.placeholder}
                    onChange={(e) =>
                      setSocialDrafts({
                        ...socialDrafts,
                        [preset.platform]: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="social-card-actions">
                  <Button
                    size="sm"
                    disabled={
                      publishingId === preset.platform || !currentUrl.trim()
                    }
                    className="btn-primary-glow"
                    onClick={async () => {
                      setPublishingId(preset.platform);
                      const payload: RecordData = {
                        ...(existing || {}),
                        platform: preset.platform,
                        label: preset.label,
                        icon: preset.platform,
                        url: currentUrl.trim(),
                        position: idx,
                        enabled: true,
                      };
                      const res = await saveEntity("social", payload, "save");
                      setPublishingId(null);
                      if (res.ok) {
                        showToast(
                          `¡${preset.label} guardada y activada en tu web!`,
                        );
                        router.refresh();
                      } else {
                        showToast(
                          res.error || "Verifica que el enlace comience con https://",
                          "error",
                        );
                      }
                    }}
                  >
                    <Check size={14} />
                    <span>
                      {publishingId === preset.platform
                        ? "Guardando…"
                        : existing
                          ? "Actualizar enlace"
                          : "Conectar y Activar"}
                    </span>
                  </Button>

                  {existing && (
                    <a
                      href={safeUrl(str(existing.url))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-action-btn"
                    >
                      <ExternalLink size={13} />
                      <span>Probar</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Dedicated Interactive Studio for Fan & Booking Messages (/admin/messages)
  if (entityKey === "messages") {
    const newMessagesCount = records.filter(
      (m) => !m.status || m.status === "new",
    ).length;

    return (
      <div className="collection-view-container">
        {notice && (
          <div className={`collection-toast toast-${notice.type}`}>
            <Sparkles size={16} />
            <span>{notice.text}</span>
          </div>
        )}

        <div className="collection-hero-banner banner-accent-indigo">
          <div className="collection-hero-left">
            <div className="collection-floating-icon-box">
              <Mail size={28} />
            </div>
            <div className="collection-hero-copy">
              <div className="collection-badge-chip">
                <Sparkles size={13} />
                <span>CONTRATACIONES, PRENSA & FANS</span>
              </div>
              <h1 className="collection-title">Bandeja de Mensajes Oficial</h1>
              <p className="collection-subtitle">
                Aquí llegan en tiempo real todos los mensajes enviados desde el formulario de Contacto de tu página web.
              </p>
              <div className="collection-live-stats-row">
                <span className="mini-stat-pill is-live">
                  <Mail size={13} />
                  <strong>{records.length}</strong> mensajes recibidos
                </span>
                <span className="mini-stat-pill is-draft">
                  <Sparkles size={13} />
                  <strong>{newMessagesCount}</strong> nuevos por leer
                </span>
              </div>
            </div>
          </div>

          <div className="collection-header-actions">
            <Link
              href="/contacto"
              target="_blank"
              className="btn-primary-glow"
              style={{ textDecoration: "none" }}
            >
              <ExternalLink size={15} />
              <span>Abrir formulario de Contacto</span>
            </Link>
          </div>
        </div>

        {records.length > 0 ? (
          <div className="messages-studio-grid">
            {records.map((m, idx) => (
              <div
                key={m.id}
                className="message-vip-card"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="message-vip-header">
                  <div className="message-sender-avatar">
                    {str(m.name || "F")
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                  <div className="message-sender-meta">
                    <h3>{str(m.name)}</h3>
                    <span>{str(m.email)}</span>
                  </div>
                  <span
                    className={`status-badge-modern ${
                      m.status === "read" ? "badge-published" : "badge-draft"
                    }`}
                  >
                    {m.status === "read" ? "Leído" : "Nuevo"}
                  </span>
                </div>

                <div className="message-vip-subject">
                  <strong>{str(m.subject || "Mensaje desde la web")}</strong>
                  {Boolean(m.phone) && (
                    <span className="phone-pill">
                      <Phone size={12} /> {str(m.phone)}
                    </span>
                  )}
                </div>

                <p className="message-vip-body">{str(m.message)}</p>

                <div className="card-actions-footer">
                  <a
                    href={`mailto:${str(m.email)}?subject=Re: ${encodeURIComponent(
                      str(m.subject || "Contacto LEYMAR"),
                    )}`}
                    className="creation-cta-pill"
                  >
                    <Send size={13} />
                    <span>Responder por correo</span>
                  </a>
                  <Link
                    href={`/admin/messages/${m.id}`}
                    className="card-action-btn"
                  >
                    <Edit3 size={13} />
                    <span>Cambiar estado</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="messages-showcase-empty-card">
            <div className="empty-inbox-orb">
              <Mail size={34} />
            </div>
            <h3>Tu bandeja de contrataciones y fans está lista y conectada</h3>
            <p>
              Cuando un productor, medio de prensa o seguidor escriba desde la sección de{" "}
              <strong>Contacto</strong> de tu sitio oficial, su mensaje aparecerá aquí al instante con sus datos para responderle en 1 clic.
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap mt-2">
              <Link
                href="/contacto"
                target="_blank"
                className="btn-primary-glow"
                style={{ textDecoration: "none" }}
              >
                <ExternalLink size={15} />
                <span>Probar formulario en /contacto</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="collection-view-container">
      {/* Toast Notification */}
      {notice && (
        <div className={`collection-toast toast-${notice.type}`}>
          <Sparkles size={16} />
          <span>{notice.text}</span>
        </div>
      )}

      {/* Vibrant Creative Module Banner */}
      <div className={`collection-hero-banner ${bannerClass}`}>
        <div className="collection-hero-left">
          <div className="collection-floating-icon-box">
            <EntityIcon size={28} />
          </div>
          <div className="collection-hero-copy">
            <div className="collection-badge-chip">
              <Sparkles size={13} />
              <span>ESTUDIO INTERACTIVO · LEYMAR WEB</span>
            </div>
            <h1 className="collection-title">{entity.label}</h1>
            <p className="collection-subtitle">
              Crea, organiza y publica tus {entity.label.toLowerCase()} en tiempo real con vista previa instantánea.
            </p>
            {entity.publishing && (
              <div className="collection-live-stats-row">
                <span className="mini-stat-pill">
                  <strong>{records.length}</strong> en total
                </span>
                <span className="mini-stat-pill is-live">
                  <CheckCircle2 size={13} />
                  <strong>{publishedCount}</strong> publicados en web
                </span>
                <span className="mini-stat-pill is-draft">
                  <Clock size={13} />
                  <strong>{draftCount}</strong> en borrador
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="collection-header-actions">
          {publicPath && (
            <Link
              href={publicPath}
              target="_blank"
              className="btn-secondary-outline"
              style={{ textDecoration: "none" }}
            >
              <ExternalLink size={15} />
              <span>Ver en la web</span>
            </Link>
          )}

          {entityKey === "newsletter" && (
            <Button
              variant="outline"
              onClick={exportCsv}
              className="btn-secondary-modern"
            >
              <Download size={15} />
              Exportar CSV
            </Button>
          )}

          {!entity.readOnly &&
            entityKey !== "media" &&
            can(role, entity.category || "content", "create") && (
              <Button asChild className="btn-primary-glow">
                <Link href={`/admin/${entityKey}/new`}>
                  <Plus size={17} />
                  <span>Nuevo {entity.singular.toLowerCase()}</span>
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
              className={`filter-pill ${
                statusFilter === "published" ? "active" : ""
              }`}
              onClick={() => setStatusFilter("published")}
            >
              <span className="dot-indicator dot-published"></span>
              Publicados <span className="pill-count">{publishedCount}</span>
            </button>
            <button
              className={`filter-pill ${
                statusFilter === "draft" ? "active" : ""
              }`}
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
            title="Vista en tarjetas visuales"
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
          {filtered.map((r, idx) => {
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
            const audioUrl = str(r.audio_preview_url);

            return (
              <div
                key={r.id}
                className="collection-media-card"
                style={{ animationDelay: `${idx * 45}ms` }}
              >
                {/* Card Artwork / Preview */}
                <Link
                  href={`/admin/${entityKey}/${r.id}`}
                  className="card-artwork-wrap"
                >
                  {img ? (
                    <Image
                      src={safeUrl(img)}
                      alt={title}
                      fill
                      unoptimized
                      className="card-artwork-img"
                      sizes="(max-width: 768px) 100vw, 320px"
                    />
                  ) : (
                    <div className={`card-artwork-placeholder ${bannerClass}`}>
                      <div className="placeholder-floating-orb">
                        <EntityIcon size={34} />
                      </div>
                      <span className="placeholder-hint-label">
                        Haz clic para subir portada
                      </span>
                    </div>
                  )}

                  {entityKey === "videos" && (
                    <span className="card-play-indicator">
                      <Play size={18} fill="currentColor" />
                    </span>
                  )}

                  {/* Status Overlay Badge */}
                  {entity.publishing && (
                    <div className="card-badge-overlay">
                      <span
                        className={`status-badge-modern badge-${
                          r.status || "draft"
                        }`}
                      >
                        <span className="badge-glow-dot"></span>
                        {r.status === "published"
                          ? "Publicado en web"
                          : r.status === "scheduled"
                            ? "Programado"
                            : "Borrador"}
                      </span>
                      {!!r.featured && (
                        <span className="badge-demo">★ Destacado</span>
                      )}
                    </div>
                  )}
                </Link>

                {/* Card Info */}
                <div className="card-body-content">
                  <h3 className="card-item-title" title={title}>
                    {title}
                  </h3>
                  <div className="card-item-meta">
                    {Boolean(r.release_type) && (
                      <span className="meta-tag">{str(r.release_type)}</span>
                    )}
                    {Boolean(r.platform) && (
                      <span className="meta-tag">{str(r.platform)}</span>
                    )}
                    {Boolean(r.venue || r.city) && (
                      <span className="meta-tag">
                        {[str(r.venue), str(r.city)].filter(Boolean).join(" · ")}
                      </span>
                    )}
                    {Boolean(r.start_at || r.release_date || r.event_date) && (
                      <span className="meta-tag">
                        {formatDate(r.start_at || r.release_date || r.event_date)}
                      </span>
                    )}
                    {Boolean(r.duration) && (
                      <span className="meta-tag">{str(r.duration)}</span>
                    )}
                    {Boolean(r.slug && entityKey === "pages") && (
                      <span className="meta-tag">/{str(r.slug)}</span>
                    )}
                  </div>

                  {/* Inline Audio Player for Tracks */}
                  {audioUrl && (
                    <div className="card-inline-audio">
                      <audio
                        controls
                        src={safeUrl(audioUrl)}
                        className="w-full h-8"
                      />
                    </div>
                  )}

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
                          const nextMode = isPublished ? "unpublish" : "publish";
                          const res = await saveEntity(
                            entityKey,
                            {
                              ...r,
                              status:
                                nextMode === "publish" ? "published" : "draft",
                            },
                            nextMode,
                          );
                          setPublishingId(null);
                          if (res.ok) {
                            showToast(
                              nextMode === "publish"
                                ? "¡Publicado en vivo con éxito!"
                                : "Cambiado a borrador",
                            );
                            router.refresh();
                          } else {
                            showToast(
                              res.error || "No se pudo actualizar",
                              "error",
                            );
                          }
                        }}
                      >
                        <Globe size={13} />
                        <span>
                          {publishingId === str(r.id)
                            ? "Guardando…"
                            : isPublished
                              ? "En vivo ✓"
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
                                `¿Eliminar "${title}"? Esta acción no se puede deshacer.`,
                              )
                            )
                              return;
                            const result = await saveEntity(
                              entityKey,
                              { id: r.id },
                              "delete",
                            );
                            if (result.ok) {
                              showToast("Registro eliminado");
                              router.refresh();
                            } else {
                              showToast(
                                result.error || "Error al eliminar",
                                "error",
                              );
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
                        {!!r.featured && (
                          <span className="badge-demo">★ Destacado</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="table-meta-text">
                        {str(
                          r.release_type ||
                            r.platform ||
                            r.venue ||
                            r.role ||
                            r.subject ||
                            "—",
                        )}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge-modern badge-${
                          r.status || "draft"
                        }`}
                      >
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
                              const nextMode = isPublished ? "unpublish" : "publish";
                              const res = await saveEntity(
                                entityKey,
                                {
                                  ...r,
                                  status:
                                    nextMode === "publish"
                                      ? "published"
                                      : "draft",
                                },
                                nextMode,
                              );
                              setPublishingId(null);
                              if (res.ok) {
                                showToast(
                                  nextMode === "publish"
                                    ? "¡Publicado en vivo!"
                                    : "Borrador guardado",
                                );
                                router.refresh();
                              } else {
                                showToast(
                                  res.error || "Error al actualizar",
                                  "error",
                                );
                              }
                            }}
                          >
                            <Globe size={13} />
                            <span>{isPublished ? "En vivo ✓" : "Publicar"}</span>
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
                                    `¿Eliminar "${title}"? Esta acción no se puede deshacer.`,
                                  )
                                )
                                  return;
                                const result = await saveEntity(
                                  entityKey,
                                  { id: r.id },
                                  "delete",
                                );
                                if (result.ok) {
                                  showToast("Registro eliminado");
                                  router.refresh();
                                } else {
                                  showToast(
                                    result.error || "No se pudo eliminar",
                                    "error",
                                  );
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
                  <span>Nuevo {entity.singular.toLowerCase()}</span>
                </Link>
              </Button>
            )}
        </div>
      )}
    </div>
  );
}
