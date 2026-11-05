import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatDate, str } from "@/lib/utils";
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
  FileText,
  Mail,
  Palette,
  CheckCircle2,
  Clock,
  HardDrive,
  Users2,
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
  ];

  const counts = await Promise.all(
    tables.map(async (t) => {
      const { count } = await db
        .from(t)
        .select("*", { count: "exact", head: true });
      return count || 0;
    }),
  );

  const [{ data: pages }, { data: events }, { data: media }, { data: releases }] =
    await Promise.all([
      db.from("pages").select("id,title,status").limit(100),
      db
        .from("events")
        .select("id,title,start_at")
        .gte("start_at", new Date().toISOString())
        .order("start_at")
        .limit(4),
      db
        .from("media")
        .select("id,title,original_name,url,mime_type")
        .order("created_at", { ascending: false })
        .limit(4),
      db
        .from("releases")
        .select("id,title,status,release_type")
        .order("created_at", { ascending: false })
        .limit(4),
    ]);

  let subscribers: number | null = null;
  let messages: { id: string; name: string; subject: string }[] = [];
  if (role !== "editor") {
    const [s, m] = await Promise.all([
      db
        .from("newsletter_subscribers")
        .select("*", { count: "exact", head: true }),
      db
        .from("contact_messages")
        .select("id,name,subject")
        .order("created_at", { ascending: false })
        .limit(4),
    ]);
    subscribers = s.count;
    messages = m.data || [];
  }

  const publishedPages = pages?.filter((p) => p.status === "published").length || 0;
  const draftPages = pages?.filter((p) => p.status === "draft").length || 0;

  return (
    <div className="dashboard-wrapper">
      {/* Hero Welcome Banner */}
      <section className="dashboard-hero-card">
        <div className="hero-content">
          <div className="hero-pill">
            <Radio size={13} className="pulse-icon" />
            <span>ESTUDIO EN VIVO · LEYMAR OFICIAL</span>
          </div>
          <h1 className="hero-title">
            Panel Creativo & Publicación
          </h1>
          <p className="hero-subtitle">
            Sube nueva música, gestiona videos oficiales, actualiza conciertos y personaliza cada rincón de tu web en tiempo real.
          </p>
        </div>
        <div className="hero-actions">
          <Link href="/admin/music/new" className="admin-btn-primary">
            <Plus size={16} />
            <span>Nueva Canción / Álbum</span>
          </Link>
          <Link href="/admin/videos/new" className="admin-btn-secondary">
            <Plus size={16} />
            <span>Subir Video</span>
          </Link>
          <Link href="/admin/home" className="admin-btn-outline">
            <Sparkles size={16} />
            <span>Editar Portada</span>
          </Link>
        </div>
      </section>

      {/* Metrics Row */}
      <div className="dashboard-stats-grid">
        <article className="stat-card stat-published">
          <div className="stat-icon-wrap">
            <CheckCircle2 size={20} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Páginas Publicadas</span>
            <strong className="stat-value">{publishedPages}</strong>
          </div>
        </article>

        <article className="stat-card stat-draft">
          <div className="stat-icon-wrap">
            <Clock size={20} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Borradores en Curso</span>
            <strong className="stat-value">{draftPages}</strong>
          </div>
        </article>

        <article className="stat-card stat-media">
          <div className="stat-icon-wrap">
            <HardDrive size={20} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Archivos & Medios</span>
            <strong className="stat-value">{counts[5]}</strong>
          </div>
        </article>

        <article className="stat-card stat-fans">
          <div className="stat-icon-wrap">
            <Users2 size={20} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Comunidad / Fans</span>
            <strong className="stat-value">{subscribers === null ? "—" : subscribers}</strong>
          </div>
        </article>
      </div>

      {/* Quick Launchpad Cards */}
      <section className="dashboard-section">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">Centro de Creación Rápida</h2>
            <p className="section-desc">Acciones directas para nutrir la web pública</p>
          </div>
        </div>

        <div className="creation-cards-grid">
          <Link href="/admin/music" className="creation-card music-accent">
            <div className="creation-card-top">
              <span className="creation-icon">
                <Music size={22} />
              </span>
              <span className="card-badge">{counts[1]} lanzamientos</span>
            </div>
            <h3>Música & Sencillos</h3>
            <p>Gestiona tu discografía oficial, enlaces a Spotify, Apple Music y letras.</p>
            <div className="creation-card-footer">
              <span>Gestionar música</span>
              <ArrowUpRight size={15} />
            </div>
          </Link>

          <Link href="/admin/videos" className="creation-card video-accent">
            <div className="creation-card-top">
              <span className="creation-icon">
                <Video size={22} />
              </span>
              <span className="card-badge">{counts[2]} videos</span>
            </div>
            <h3>Videos Oficiales</h3>
            <p>Publica videoclips de YouTube o archivos locales con portadas atractivas.</p>
            <div className="creation-card-footer">
              <span>Gestionar videos</span>
              <ArrowUpRight size={15} />
            </div>
          </Link>

          <Link href="/admin/events" className="creation-card event-accent">
            <div className="creation-card-top">
              <span className="creation-icon">
                <Calendar size={22} />
              </span>
              <span className="card-badge">{counts[3]} conciertos</span>
            </div>
            <h3>Giras & Conciertos</h3>
            <p>Programa próximas fechas en vivo, ciudades, enlaces de tickets y sold out.</p>
            <div className="creation-card-footer">
              <span>Gestionar fechas</span>
              <ArrowUpRight size={15} />
            </div>
          </Link>

          <Link href="/admin/galleries" className="creation-card gallery-accent">
            <div className="creation-card-top">
              <span className="creation-icon">
                <ImageIcon size={22} />
              </span>
              <span className="card-badge">{counts[4]} álbumes</span>
            </div>
            <h3>Galerías de Fotos</h3>
            <p>Fotografías oficiales de presentaciones, sesiones y momentos especiales.</p>
            <div className="creation-card-footer">
              <span>Gestionar fotos</span>
              <ArrowUpRight size={15} />
            </div>
          </Link>
        </div>
      </section>

      {/* Main Grid: Content overview & Recent activity */}
      <div className="dashboard-grid">
        <section className="admin-card chart-card">
          <div className="card-header-clean">
            <h2>Distribución de Contenido</h2>
            <span className="subtle-tag">Base de datos</span>
          </div>
          <ContentChart
            data={["Páginas", "Música", "Videos", "Conciertos", "Galerías"].map(
              (name, i) => ({ name, total: counts[i] }),
            )}
          />
        </section>

        <section className="admin-card">
          <div className="card-header-clean">
            <h2>Música Reciente</h2>
            <Link href="/admin/music/new" className="mini-action-link">
              <Plus size={14} /> Nuevo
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
                  <div className="item-main">
                    <strong>{r.title}</strong>
                    <span className="item-meta">{r.release_type}</span>
                  </div>
                  <span className={`status-pill pill-${r.status}`}>
                    {r.status}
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
                    <span className="item-meta">{formatDate(e.start_at)}</span>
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
    </div>
  );
}
