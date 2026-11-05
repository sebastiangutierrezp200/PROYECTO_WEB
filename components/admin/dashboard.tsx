import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatDate, str } from "@/lib/utils";
import ContentChart from "./chart";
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
  const [{ data: pages }, { data: events }, { data: media }] =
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
        .select("id,title,original_name")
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
  return (
    <>
      <div className="admin-heading">
        <div>
          <p className="eyebrow">TU ESCENARIO DIGITAL</p>
          <h1>Todo empieza con tu voz.</h1>
          <p>Administra el universo LEYMAR desde un solo lugar.</p>
        </div>
        <Link href="/admin/home" className="button">
          Editar inicio
        </Link>
      </div>
      <div className="dashboard-stats">
        {[
          [
            "Páginas publicadas",
            pages?.filter((p) => p.status === "published").length || 0,
          ],
          [
            "Borradores",
            pages?.filter((p) => p.status === "draft").length || 0,
          ],
          ["Archivos", counts[5]],
          ["Suscriptores", subscribers === null ? "—" : subscribers],
        ].map(([label, value]) => (
          <article className="admin-card" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="admin-card">
          <h2>Contenido del sitio</h2>
          <ContentChart
            data={["Páginas", "Música", "Videos", "Conciertos", "Galerías"].map(
              (name, i) => ({ name, total: counts[i] }),
            )}
          />
        </section>
        <section className="admin-card">
          <h2>Acciones rápidas</h2>
          <div className="quick-actions">
            {[
              ["events/new", "Nuevo concierto"],
              ["music/new", "Nuevo lanzamiento"],
              ["media", "Subir fotografías"],
              ["home", "Editar inicio"],
              ["videos/new", "Nuevo video"],
              ["press/new", "Nueva noticia"],
            ].map(([url, label]) => (
              <Link key={url} href={`/admin/${url}`}>
                {label}
              </Link>
            ))}
          </div>
        </section>
        <section className="admin-card">
          <h2>Próximos conciertos</h2>
          {events?.length ? (
            events.map((e) => (
              <Link
                className="dashboard-item"
                key={e.id}
                href={`/admin/events/${e.id}`}
              >
                <strong>{e.title}</strong>
                <small>{formatDate(e.start_at)}</small>
              </Link>
            ))
          ) : (
            <p className="muted">Aún no hay próximas fechas.</p>
          )}
        </section>
        <section className="admin-card">
          <h2>Últimos mensajes</h2>
          {role === "editor" ? (
            <p className="muted">Disponible para administradores.</p>
          ) : messages.length ? (
            messages.map((m) => (
              <Link
                className="dashboard-item"
                key={m.id}
                href={`/admin/messages/${m.id}`}
              >
                <strong>{m.name}</strong>
                <small>{m.subject}</small>
              </Link>
            ))
          ) : (
            <p className="muted">Tu bandeja está vacía.</p>
          )}
        </section>
        <section className="admin-card">
          <h2>Archivos recientes</h2>
          {media?.map((m) => (
            <Link
              className="dashboard-item"
              key={m.id}
              href={`/admin/media/${m.id}`}
            >
              {str(m.title || m.original_name)}
            </Link>
          ))}
          {!media?.length && (
            <p className="muted">Aún no has subido archivos.</p>
          )}
        </section>
        <section className="admin-card">
          <h2>Visitas del sitio</h2>
          <p className="muted">
            Analítica no conectada. No se muestran cifras simuladas.
          </p>
          <p>Puedes activar Vercel Analytics al desplegar el proyecto.</p>
        </section>
      </div>
    </>
  );
}
