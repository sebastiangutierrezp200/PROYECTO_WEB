import Link from "next/link";
import Image from "next/image";
import { requireUser } from "@/lib/auth";
import { formatDate, str, safeUrl } from "@/lib/utils";
import ContentChart from "./chart";
import {
  Music,
  Video,
  Calendar,
  Image as ImageIcon,
  Sparkles,
  ArrowUpRight,
  Plus,
  Radio,
  CheckCircle2,
  HardDrive,
  Upload,
  ExternalLink,
  Headphones,
  Globe,
} from "lucide-react";

export async function Dashboard() {
  const { db, role } = await requireUser();
  const tables = [
    "pages",
    "releases",
    "videos",
    "events",
    "galleries",
    "media",
    "tracks",
  ];

  const counts = await Promise.all(
    tables.map(async (t) => {
      const { count } = await db
        .from(t)
        .select("*", { count: "exact", head: true });
      return count || 0;
    }),
  );

  const [
    { data: events },
    { data: media },
    { data: releases },
    { data: videos },
  ] = await Promise.all([
    db
      .from("events")
      .select("id,title,start_at,city,venue,status")
      .order("start_at", { ascending: true })
      .limit(4),
    db
      .from("media")
      .select("id,title,original_name,url,mime_type")
      .order("created_at", { ascending: false })
      .limit(6),
    db
      .from("releases")
      .select("id,title,status,release_type,cover_url")
      .order("created_at", { ascending: false })
      .limit(4),
    db
      .from("videos")
      .select("id,title,status,platform,thumbnail_url,video_url")
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  let messages: { id: string; name: string; subject: string }[] = [];
  if (role !== "editor") {
    const m = await db
      .from("contact_messages")
      .select("id,name,subject")
      .order("created_at", { ascending: false })
      .limit(4);
    messages = m.data || [];
  }

  return (
    <div className="dashboard-wrapper">
      {/* Hero Welcome Banner */}
      <section className="dashboard-hero-card">
        <div className="hero-content">
          <div className="hero-pill">
            <Radio size={13} className="pulse-icon" />
            <span>ESTUDIO CREATIVO EN TIEMPO REAL · LEYMAR OFICIAL</span>
          </div>
          <h1 className="hero-title">¿Qué quieres publicar hoy en tu web?</h1>
          <p className="hero-subtitle">
            Sube fotos a tu galería, lanza nuevas canciones, publica videos oficiales o anuncia conciertos en un solo clic. Todo se actualiza al instante.
          </p>
        </div>
        <div className="hero-actions">
          <Link href="/admin/media" className="admin-btn-primary">
            <Upload size={16} />
            <span>Subir Foto o Video</span>
          </Link>
          <Link href="/admin/music/new" className="admin-btn-secondary">
            <Plus size={16} />
            <span>Nueva Música</span>
          </Link>
          <Link href="/admin/videos/new" className="admin-btn-secondary">
            <Video size={16} />
            <span>Nuevo Video</span>
          </Link>
          <Link href="/admin/home" className="admin-btn-outline">
            <Sparkles size={16} />
            <span>Editar Portada</span>
          </Link>
        </div>
      </section>

      {/* Metrics Row */}
      <div className="dashboard-stats-grid">
        <Link href="/admin/music" className="stat-card stat-published">
          <div className="stat-icon-wrap">
            <Music size={20} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Lanzamientos & Canciones</span>
            <strong className="stat-value">{counts[1] + counts[6]}</strong>
          </div>
        </Link>

        <Link href="/admin/videos" className="stat-card stat-draft">
          <div className="stat-icon-wrap">
            <Video size={20} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Videos Oficiales</span>
            <strong className="stat-value">{counts[2]}</strong>
          </div>
        </Link>

        <Link href="/admin/media" className="stat-card stat-media">
          <div className="stat-icon-wrap">
            <HardDrive size={20} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Fotos & Archivos Subidos</span>
            <strong className="stat-value">{counts[5]}</strong>
          </div>
        </Link>

        <Link href="/admin/events" className="stat-card stat-fans">
          <div className="stat-icon-wrap">
            <Calendar size={20} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Conciertos & Fechas</span>
            <strong className="stat-value">{counts[3]}</strong>
          </div>
        </Link>
      </div>

      {/* Quick Launchpad Cards */}
      <section className="dashboard-section">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">Centro de Publicación Directa</h2>
            <p className="section-desc">
              Elige qué sección de tu sitio oficial quieres alimentar ahora mismo
            </p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="btn-secondary-outline"
            style={{ textDecoration: "none" }}
          >
            <Globe size={14} />
            <span>Abrir web oficial</span>
          </Link>
        </div>

        <div className="creation-cards-grid">
          <div className="creation-card music-accent">
            <div className="creation-card-top">
              <span className="creation-icon">
                <Music size={22} />
              </span>
              <span className="card-badge">{counts[1]} álbumes / sencillos</span>
            </div>
            <h3>Música & Canciones</h3>
            <p>
              Sube tus portadas, fragmentos MP3, letras y enlaces a Spotify, Apple Music y YouTube.
            </p>
            <div className="creation-card-actions-row">
              <Link href="/admin/music/new" className="creation-cta-pill">
                <Plus size={14} /> Subir Lanzamiento
              </Link>
              <Link href="/admin/tracks/new" className="creation-cta-pill subtle">
                <Headphones size={14} /> + Canción MP3
              </Link>
            </div>
          </div>

          <div className="creation-card video-accent">
            <div className="creation-card-top">
              <span className="creation-icon">
                <Video size={22} />
              </span>
              <span className="card-badge">{counts[2]} videos</span>
            </div>
            <h3>Videos Oficiales</h3>
            <p>
              Pega un enlace de YouTube o sube un archivo MP4 directo y publícalo en la sección de Videos.
            </p>
            <div className="creation-card-actions-row">
              <Link href="/admin/videos/new" className="creation-cta-pill">
                <Plus size={14} /> Publicar Video
              </Link>
              <Link
                href="/videos"
                target="_blank"
                className="creation-cta-pill subtle"
              >
                <ExternalLink size={13} /> Ver en web
              </Link>
            </div>
          </div>

          <div className="creation-card gallery-accent">
            <div className="creation-card-top">
              <span className="creation-icon">
                <ImageIcon size={22} />
              </span>
              <span className="card-badge">{counts[5]} archivos</span>
            </div>
            <h3>Galería & Fotografías</h3>
            <p>
              Arrastra fotos desde tu computadora o celular y publícalas en 1 clic en la Galería Oficial.
            </p>
            <div className="creation-card-actions-row">
              <Link href="/admin/media" className="creation-cta-pill">
                <Upload size={14} /> Subir Fotos
              </Link>
              <Link
                href="/galeria"
                target="_blank"
                className="creation-cta-pill subtle"
              >
                <ExternalLink size={13} /> Ver Galería
              </Link>
            </div>
          </div>

          <div className="creation-card event-accent">
            <div className="creation-card-top">
              <span className="creation-icon">
                <Calendar size={22} />
              </span>
              <span className="card-badge">{counts[3]} conciertos</span>
            </div>
            <h3>Giras & Conciertos</h3>
            <p>
              Agrega nuevas presentaciones en vivo con su afiche, escenario, ciudad y link de entradas.
            </p>
            <div className="creation-card-actions-row">
              <Link href="/admin/events/new" className="creation-cta-pill">
                <Plus size={14} /> Nuevo Concierto
              </Link>
              <Link
                href="/conciertos"
                target="_blank"
                className="creation-cta-pill subtle"
              >
                <ExternalLink size={13} /> Ver Fechas
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Strip: Latest Uploaded Photos & Media */}
      {media && media.length > 0 && (
        <section className="admin-card dashboard-media-strip-card">
          <div className="card-header-clean">
            <div>
              <h2>Últimos Archivos & Fotografías Subidas</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Haz clic en cualquier archivo para editarlo o publicarlo en la Galería Oficial
              </p>
            </div>
            <Link href="/admin/media" className="mini-action-link">
              <Upload size={14} /> Subir más archivos
            </Link>
          </div>

          <div className="dashboard-media-thumbs-grid">
            {media.map((m) => {
              const isImg = str(m.mime_type).startsWith("image/");
              const title = str(m.title || m.original_name);
              return (
                <Link
                  key={m.id}
                  href={`/admin/media/${m.id}`}
                  className="dashboard-media-thumb-card"
                >
                  <div className="dashboard-media-thumb-box">
                    {isImg ? (
                      <Image
                        src={safeUrl(m.url)}
                        alt={title}
                        fill
                        unoptimized
                        className="dashboard-media-thumb-img"
                      />
                    ) : (
                      <div className="dashboard-media-thumb-icon">
                        <Video size={26} />
                      </div>
                    )}
                  </div>
                  <span className="dashboard-media-thumb-caption truncate">
                    {title}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Grid: Content overview & Recent activity */}
      <div className="dashboard-grid">
        <section className="admin-card">
          <div className="card-header-clean">
            <h2>Música Reciente</h2>
            <Link href="/admin/music/new" className="mini-action-link">
              <Plus size={14} /> Agregar
            </Link>
          </div>
          <div className="recent-list">
            {releases?.length ? (
              releases.map((r) => (
                <Link
                  className="dashboard-item-modern"
                  key={r.id}
                  href={`/admin/music/${r.id}`}
                >
                  <div className="item-main-with-thumb">
                    {r.cover_url ? (
                      <img
                        src={safeUrl(r.cover_url)}
                        alt={r.title}
                        className="mini-row-thumb"
                      />
                    ) : (
                      <span className="mini-row-icon">
                        <Music size={15} />
                      </span>
                    )}
                    <div className="item-main">
                      <strong>{r.title}</strong>
                      <span className="item-meta">
                        {str(r.release_type).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <span className={`status-pill pill-${r.status}`}>
                    {r.status === "published" ? "Publicado" : "Borrador"}
                  </span>
                </Link>
              ))
            ) : (
              <p className="muted-empty">No hay lanzamientos aún.</p>
            )}
          </div>
        </section>

        <section className="admin-card">
          <div className="card-header-clean">
            <h2>Videos Recientes</h2>
            <Link href="/admin/videos/new" className="mini-action-link">
              <Plus size={14} /> Agregar
            </Link>
          </div>
          <div className="recent-list">
            {videos?.length ? (
              videos.map((v) => (
                <Link
                  className="dashboard-item-modern"
                  key={v.id}
                  href={`/admin/videos/${v.id}`}
                >
                  <div className="item-main-with-thumb">
                    <span className="mini-row-icon">
                      <Video size={15} />
                    </span>
                    <div className="item-main">
                      <strong>{v.title}</strong>
                      <span className="item-meta">
                        {str(v.platform || "video").toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <span className={`status-pill pill-${v.status}`}>
                    {v.status === "published" ? "Publicado" : "Borrador"}
                  </span>
                </Link>
              ))
            ) : (
              <p className="muted-empty">No hay videos publicados aún.</p>
            )}
          </div>
        </section>

        <section className="admin-card">
          <div className="card-header-clean">
            <h2>Próximos Conciertos</h2>
            <Link href="/admin/events/new" className="mini-action-link">
              <Plus size={14} /> Agendar
            </Link>
          </div>
          <div className="recent-list">
            {events?.length ? (
              events.map((e) => (
                <Link
                  className="dashboard-item-modern"
                  key={e.id}
                  href={`/admin/events/${e.id}`}
                >
                  <div className="item-main">
                    <strong>{e.title}</strong>
                    <span className="item-meta">
                      {[str(e.city), formatDate(e.start_at)]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </div>
                  <ArrowUpRight size={14} className="hover-arrow" />
                </Link>
              ))
            ) : (
              <p className="muted-empty">Aún no hay conciertos programados.</p>
            )}
          </div>
        </section>

        <section className="admin-card">
          <div className="card-header-clean">
            <h2>Mensajes de Contacto</h2>
            <Link href="/admin/messages" className="mini-action-link">
              Ver todos
            </Link>
          </div>
          <div className="recent-list">
            {role === "editor" ? (
              <p className="muted-empty">Disponible para administradores.</p>
            ) : messages.length ? (
              messages.map((m) => (
                <Link
                  className="dashboard-item-modern"
                  key={m.id}
                  href={`/admin/messages/${m.id}`}
                >
                  <div className="item-main">
                    <strong>{m.name}</strong>
                    <span className="item-meta">{m.subject}</span>
                  </div>
                  <ArrowUpRight size={14} className="hover-arrow" />
                </Link>
              ))
            ) : (
              <p className="muted-empty">Tu bandeja de mensajes está vacía.</p>
            )}
          </div>
        </section>
      </div>

      {/* Content Overview Chart */}
      <section className="admin-card chart-card">
        <div className="card-header-clean">
          <h2>Resumen de Contenido en tu Sitio Oficial</h2>
          <span className="subtle-tag">Actualizado en vivo</span>
        </div>
        <ContentChart
          data={["Páginas", "Música", "Videos", "Conciertos", "Galerías"].map(
            (name, i) => ({ name, total: counts[i] }),
          )}
        />
      </section>
    </div>
  );
}
