import Link from "next/link";
import Image from "next/image";
import { requireUser } from "@/lib/auth";
import { formatDate, str, safeUrl } from "@/lib/utils";
import ContentChart from "./chart";
import { QuickUploadWidget } from "./quick-upload-widget";
import {
  Music,
  Video,
  Calendar,
  Image as ImageIcon,
  Sparkles,
  ArrowUpRight,
  Plus,
  Radio,
  HardDrive,
  Upload,
  ExternalLink,
  Headphones,
  Globe,
  Disc3,
  Play,
  Flame,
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
      {/* Vibrant Creative Hero Banner */}
      <section className="dashboard-hero-card">
        <div className="hero-decorative-shapes" aria-hidden="true">
          <span className="hero-shape shape-1" />
          <span className="hero-shape shape-2" />
          <span className="hero-shape shape-3" />
        </div>

        <div className="hero-content">
          <div className="hero-pill">
            <Radio size={13} className="pulse-icon" />
            <span>ESTUDIO CREATIVO OFICIAL · LEYMAR</span>
            <span className="equalizer-bars" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <h1 className="hero-title">
            Tu Música. Tu Imagen.{" "}
            <span className="hero-gradient-word">En Vivo.</span>
          </h1>
          <p className="hero-subtitle">
            Bienvenida a tu estudio interactivo. Sube fotografías, lanza sencillos, publica videoclips y anuncia tus próximos conciertos en segundos.
          </p>

          <div className="hero-actions">
            <Link href="/admin/music/new" className="admin-btn-primary">
              <Disc3 size={17} className="spin-slow-icon" />
              <span>Lanzar Música</span>
            </Link>
            <Link href="/admin/videos/new" className="admin-btn-secondary">
              <Play size={16} />
              <span>Publicar Video</span>
            </Link>
            <Link href="/admin/events/new" className="admin-btn-secondary">
              <Calendar size={16} />
              <span>Nuevo Concierto</span>
            </Link>
            <Link href="/admin/home" className="admin-btn-outline">
              <Sparkles size={16} />
              <span>Editar Portada Web</span>
            </Link>
          </div>
        </div>

        {/* Floating Visual Studio Vinyl Card on the Right of Hero */}
        <div className="hero-visual-showcase">
          <div className="hero-vinyl-widget">
            <div className="vinyl-disc- spinning">
              <div className="vinyl-grooves" />
              <div className="vinyl-center-label">L</div>
            </div>
            <div className="hero-mini-glass-card">
              <span className="mini-live-tag">
                <Flame size={12} /> SITIO OFICIAL ACTIVO
              </span>
              <strong>LEYMAR · La Psicóloga de la Salsa</strong>
              <span>
                {counts[1] + counts[6]} temas · {counts[2]} videos · {counts[5]} fotos
              </span>
              <Link href="/" target="_blank" className="mini-open-web-link">
                <span>Ver página oficial</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 1-Click Drag & Drop Express Uploader right on the Dashboard */}
      <QuickUploadWidget />

      {/* Colorful 3D Metric Pills Row */}
      <div className="dashboard-stats-grid">
        <Link href="/admin/music" className="stat-card stat-published">
          <div className="stat-icon-wrap">
            <Music size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Música & Canciones</span>
            <strong className="stat-value">{counts[1] + counts[6]}</strong>
          </div>
          <span className="stat-floating-arrow">
            <ArrowUpRight size={16} />
          </span>
        </Link>

        <Link href="/admin/videos" className="stat-card stat-draft">
          <div className="stat-icon-wrap">
            <Video size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Videos Oficiales</span>
            <strong className="stat-value">{counts[2]}</strong>
          </div>
          <span className="stat-floating-arrow">
            <ArrowUpRight size={16} />
          </span>
        </Link>

        <Link href="/admin/media" className="stat-card stat-media">
          <div className="stat-icon-wrap">
            <HardDrive size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Fotos & Galería</span>
            <strong className="stat-value">{counts[5]}</strong>
          </div>
          <span className="stat-floating-arrow">
            <ArrowUpRight size={16} />
          </span>
        </Link>

        <Link href="/admin/events" className="stat-card stat-fans">
          <div className="stat-icon-wrap">
            <Calendar size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Giras & Conciertos</span>
            <strong className="stat-value">{counts[3]}</strong>
          </div>
          <span className="stat-floating-arrow">
            <ArrowUpRight size={16} />
          </span>
        </Link>
      </div>

      {/* Vibrant Bento Creation Cards */}
      <section className="dashboard-section">
        <div className="section-header-row">
          <div>
            <span className="section-eyebrow-pill">
              <Sparkles size={12} /> MÓDULOS CREATIVOS
            </span>
            <h2 className="section-title">Centro de Publicación en Tiempo Real</h2>
            <p className="section-desc">
              Haz clic en cualquier tarjeta para crear contenido nuevo o ver cómo luce en tu web
            </p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="btn-secondary-outline"
            style={{ textDecoration: "none" }}
          >
            <Globe size={15} />
            <span>Abrir web oficial</span>
          </Link>
        </div>

        <div className="creation-cards-grid">
          <div className="creation-card music-accent">
            <div className="creation-card-glow" />
            <div className="creation-card-top">
              <span className="creation-icon">
                <Disc3 size={24} />
              </span>
              <span className="card-badge">{counts[1]} álbumes / sencillos</span>
            </div>
            <h3>Música & Canciones</h3>
            <p>
              Sube portadas de impacto, audios MP3 para escuchar en la web y enlaces a Spotify y Apple Music.
            </p>
            <div className="creation-card-actions-row">
              <Link href="/admin/music/new" className="creation-cta-pill">
                <Plus size={14} /> Nuevo Álbum
              </Link>
              <Link href="/admin/tracks/new" className="creation-cta-pill subtle">
                <Headphones size={14} /> + Canción MP3
              </Link>
            </div>
          </div>

          <div className="creation-card video-accent">
            <div className="creation-card-glow" />
            <div className="creation-card-top">
              <span className="creation-icon">
                <Video size={24} />
              </span>
              <span className="card-badge">{counts[2]} videoclips</span>
            </div>
            <h3>Videos Oficiales</h3>
            <p>
              Pega un link de YouTube (detecta la portada sola) o sube tu propio archivo de video MP4.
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
                <ExternalLink size={13} /> Ver Videos
              </Link>
            </div>
          </div>

          <div className="creation-card gallery-accent">
            <div className="creation-card-glow" />
            <div className="creation-card-top">
              <span className="creation-icon">
                <ImageIcon size={24} />
              </span>
              <span className="card-badge">{counts[5]} fotografías</span>
            </div>
            <h3>Galería Fotográfica</h3>
            <p>
              Administra tus sesiones de fotos y publícalas con 1 clic en el mosaico interactivo de la web.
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
            <div className="creation-card-glow" />
            <div className="creation-card-top">
              <span className="creation-icon">
                <Calendar size={24} />
              </span>
              <span className="card-badge">{counts[3]} fechas</span>
            </div>
            <h3>Giras & Conciertos</h3>
            <p>
              Anuncia nuevas fechas en vivo con afiche oficial, ciudad, escenario y venta de boletería.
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
              <span className="section-eyebrow-pill">
                <ImageIcon size={12} /> GALERÍA RECIENTE
              </span>
              <h2>Tus Últimas Fotografías & Archivos</h2>
            </div>
            <Link href="/admin/media" className="mini-action-link">
              <Upload size={14} /> Ver biblioteca completa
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
                        <Video size={28} />
                      </div>
                    )}
                    <span className="thumb-hover-pill">Gestionar →</span>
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
            <h2>🎵 Música Reciente</h2>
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
                        <Music size={16} />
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
                    {r.status === "published" ? "En vivo" : "Borrador"}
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
            <h2>🎬 Videos Recientes</h2>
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
                      <Video size={16} />
                    </span>
                    <div className="item-main">
                      <strong>{v.title}</strong>
                      <span className="item-meta">
                        {str(v.platform || "video").toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <span className={`status-pill pill-${v.status}`}>
                    {v.status === "published" ? "En vivo" : "Borrador"}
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
            <h2>🎤 Próximos Conciertos</h2>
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
                  <ArrowUpRight size={15} className="hover-arrow" />
                </Link>
              ))
            ) : (
              <p className="muted-empty">Aún no hay conciertos programados.</p>
            )}
          </div>
        </section>

        <section className="admin-card">
          <div className="card-header-clean">
            <h2>💌 Mensajes de Fans</h2>
            <Link href="/admin/messages" className="mini-action-link">
              Ver bandeja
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
                  <ArrowUpRight size={15} className="hover-arrow" />
                </Link>
              ))
            ) : (
              <p className="muted-empty">Tu bandeja de mensajes está vacía.</p>
            )}
          </div>
        </section>
      </div>

      {/* Content Overview Chart */}
      <section className="admin-card chart-card studio-analytics-card">
        <div className="card-header-clean analytics-card-header">
          <div>
            <span className="section-eyebrow-pill">
              <Sparkles size={12} /> ANALÍTICA & PULSO CREATIVO
            </span>
            <h2>Estadísticas de Contenido en tu Sitio Oficial</h2>
          </div>
          <span className="analytics-sync-badge">
            <span className="pulse-dot" /> Sincronizado en tiempo real
          </span>
        </div>
        <ContentChart
          data={[
            {
              name: "Música",
              total: counts[1] + counts[6],
              href: "/admin/music",
            },
            {
              name: "Videos",
              total: counts[2],
              href: "/admin/videos",
            },
            {
              name: "Fotos",
              total: counts[5],
              href: "/admin/media",
            },
            {
              name: "Conciertos",
              total: counts[3],
              href: "/admin/events",
            },
            {
              name: "Galerías",
              total: counts[4],
              href: "/admin/galleries",
            },
            {
              name: "Páginas",
              total: counts[0],
              href: "/admin/pages",
            },
          ]}
        />
      </section>
    </div>
  );
}
