import { T, LocalDate } from "@/components/site/language";
/* This is a request-rendered Server Component: visibility is evaluated against server time. */
/* eslint-disable react-hooks/purity */
import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { Play, Disc3, Music2 } from "lucide-react";
import type { Block, RecordData, Theme } from "@/types/cms";
import { str, safeUrl } from "@/lib/utils";
import { cleanHtml } from "@/lib/utils/sanitize";
import { Hero } from "@/components/site/hero";
import { Reveal } from "@/components/site/motion";
import { Embed } from "@/components/site/embed";
import { ContactForm, NewsletterForm } from "@/components/site/forms";
export function Rich({ html }: { html: unknown }) {
  return (
    <div
      className="rich-text"
      dangerouslySetInnerHTML={{ __html: cleanHtml(str(html)) }}
    />
  );
}
export function DemoTag({ record }: { record: RecordData }) {
  return record.is_demo ? (
    <span className="demo-tag">
      <T text={"DEMOSTRACIÓN EDITABLE"} />
    </span>
  ) : null;
}
function Cover({ src, alt }: { src: unknown; alt: string }) {
  return (
    <div className="cover">
      {safeUrl(src) ? (
        <Image
          src={safeUrl(src)}
          alt={alt}
          fill
          sizes="(max-width: 640px) 90vw, 35vw"
        />
      ) : (
        <div className="cover-empty">
          <Disc3 strokeWidth={0.65} />
          <span>LEYMAR</span>
        </div>
      )}
    </div>
  );
}
export function MusicCards({ records }: { records: RecordData[] }) {
  return (
    <div className="card-grid">
      {records.map((r) => (
        <article className="music-card" key={str(r.id)}>
          <Link href={`/musica/${r.slug}`}>
            <Cover src={r.cover_url} alt={str(r.title)} />
            <div className="card-meta">
              <span>{str(r.release_type) || <T text="MÚSICA" />}</span>
              <Play size={18} />
            </div>
            <h3>{str(r.title)}</h3>
          </Link>
          <DemoTag record={r} />
        </article>
      ))}
    </div>
  );
}
function EventList({
  records,
  empty,
}: {
  records: RecordData[];
  empty: string;
}) {
  const now = Date.now();
  const upcoming = records
    .filter((r) => new Date(str(r.start_at)).getTime() >= now)
    .sort((a, b) => str(a.start_at).localeCompare(str(b.start_at)));
  const previous = records
    .filter((r) => new Date(str(r.start_at)).getTime() < now)
    .sort((a, b) => str(b.start_at).localeCompare(str(a.start_at)));
  const render = (items: RecordData[]) =>
    items.map((r) => (
      <article className="event-row" key={str(r.id)}>
        <div>
          <time>{<LocalDate value={r.start_at} />}</time>
          <h3>
            <Link href={`/conciertos/${r.slug}`}>{str(r.title)}</Link>
          </h3>
          <span>{[r.city, r.venue].filter(Boolean).join(" · ")}</span>
          <DemoTag record={r} />
        </div>
        {r.sold_out ? (
          <span className="badge">
            <T text={"AGOTADO"} />
          </span>
        ) : safeUrl(r.ticket_url) ? (
          <a
            className="button button-outline"
            href={safeUrl(r.ticket_url)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {str(r.ticket_label) || <T text="ENTRADAS" />}
          </a>
        ) : (
          <Link className="text-link" href={`/conciertos/${r.slug}`}>
            <T text={"VER DETALLES"} />
          </Link>
        )}
      </article>
    ));
  return (
    <div>
      {upcoming.length ? (
        render(upcoming)
      ) : (
        <p className="empty-state">{empty}</p>
      )}
      {previous.length > 0 && (
        <details className="past-events">
          <summary>
            <T text="Conciertos anteriores" /> ({previous.length})
          </summary>
          {render(previous)}
        </details>
      )}
    </div>
  );
}
export function SectionRenderer({
  blocks,
  data,
  theme,
  settings,
  formsAvailable = true,
  pageHeading = false,
}: {
  blocks: Block[];
  data: Record<string, RecordData[]>;
  theme: Theme;
  settings: Record<string, unknown>;
  formsAvailable?: boolean;
  pageHeading?: boolean;
}) {
  const now = Date.now();
  return (
    <>
      {blocks
        .filter(
          (b) =>
            b.enabled &&
            (!b.starts_at || new Date(b.starts_at).getTime() <= now) &&
            (!b.ends_at || new Date(b.ends_at).getTime() > now),
        )
        .map((b, index) => {
          const t = b.type;
          const quote =
            t === "quote"
              ? (data.testimonials || []).find(
                  (item) => item.id === b.content.testimonial_id,
                )
              : undefined;
          const c = quote
            ? {
                ...b.content,
                title: str(quote.quote),
                subtitle: str(quote.author),
              }
            : b.content;
          const style: CSSProperties = {
            background: b.styles.background || undefined,
            color: b.styles.color || undefined,
            textAlign: b.styles.alignment,
            paddingBlock:
              b.styles.padding === undefined
                ? undefined
                : `${b.styles.padding}px`,
          };
          if (t === "hero_video" || t === "hero_image")
            return (
              <Hero
                key={b.id}
                block={
                  t === "hero_image"
                    ? {
                        ...b,
                        content: {
                          ...c,
                          background_type: c.background_type || "image",
                        },
                      }
                    : b
                }
                theme={theme}
              />
            );
          if (t === "spacer")
            return (
              <div key={b.id} style={{ height: b.styles.padding || 64 }} />
            );
          if (t === "divider")
            return <hr key={b.id} className="section-divider" />;
          if (t === "marquee")
            return (
              <div
                key={b.id}
                className={`marquee ${theme.animations ? "animated" : ""}`}
                style={style}
              >
                <span>{c.title}</span>
                <span aria-hidden="true">{c.title}</span>
              </div>
            );
          let body: React.ReactNode = null;
          const releases = [...(data.releases || [])].sort(
            (a, b) => Number(a.position || 0) - Number(b.position || 0),
          );
          if (t === "music_grid")
            body = releases.length ? (
              <MusicCards records={releases} />
            ) : (
              <p className="empty-state">
                {str(settings.empty_music) ||
                  "Los próximos lanzamientos aparecerán aquí."}
              </p>
            );
          if (t === "music_release") {
            const r = releases.find((r) => r.featured) || releases[0];
            body = r ? (
              <div className="featured-release">
                <Cover src={r.cover_url} alt={str(r.title)} />
                <div>
                  <DemoTag record={r} />
                  <p className="eyebrow">{str(r.release_type)}</p>
                  <h3>{str(r.title)}</h3>
                  <Rich html={r.description} />
                  <Link className="button" href={`/musica/${r.slug}`}>
                    <Music2 size={16} />
                    <T text={"EXPLORAR LANZAMIENTO"} />
                  </Link>
                </div>
              </div>
            ) : null;
          }
          if (["rich_text", "heading", "image_text", "quote"].includes(t))
            body = (
              <>
                {c.body && <Rich html={c.body} />}
                <Action content={c} />
              </>
            );
          if (t === "image_text")
            body = (
              <div className="image-text">
                <div>
                  {safeUrl(c.image) ? (
                    <div className="editorial-image">
                      <Image
                        src={safeUrl(c.image)}
                        alt={c.alt || ""}
                        fill
                        sizes="(max-width: 640px) 90vw, 45vw"
                      />
                    </div>
                  ) : (
                    <div className="type-panel" aria-hidden="true">
                      L<span>LEYMAR</span>
                    </div>
                  )}
                </div>
                <div>
                  {c.body && <Rich html={c.body} />}
                  <Action content={c} />
                </div>
              </div>
            );
          if (t === "image")
            body = safeUrl(c.image) ? (
              <div className="editorial-image">
                <Image
                  src={safeUrl(c.image)}
                  alt={c.alt || ""}
                  fill
                  sizes="90vw"
                />
              </div>
            ) : null;
          if (t === "video")
            body =
              c.collection === "true" ? (
                <div className="card-grid">
                  {(data.videos || []).map((v) => (
                    <article key={str(v.id)}>
                      <h3>{str(v.title)}</h3>
                      <DemoTag record={v} />
                      {safeUrl(v.embed_url || v.video_url) ? (
                        v.platform === "file" ? (
                          <video
                            controls
                            preload="metadata"
                            poster={safeUrl(v.thumbnail_url) || undefined}
                            src={safeUrl(v.video_url)}
                          />
                        ) : (
                          <Embed
                            url={str(v.embed_url || v.video_url)}
                            title={str(v.title)}
                          />
                        )
                      ) : (
                        <Rich html={v.description} />
                      )}
                    </article>
                  ))}
                </div>
              ) : safeUrl(c.video) ? (
                <video
                  controls
                  preload="metadata"
                  poster={safeUrl(c.image) || undefined}
                  src={safeUrl(c.video)}
                />
              ) : c.body ? (
                <Rich html={c.body} />
              ) : null;
          if (
            ["spotify_embed", "youtube_embed", "apple_music_embed"].includes(t)
          )
            body = <Embed url={c.url || ""} title={c.title || t} />;
          if (t === "events" || t === "event_featured")
            body = (
              <EventList
                records={
                  t === "event_featured"
                    ? (data.events || []).filter((e) => e.featured).slice(0, 1)
                    : data.events || []
                }
                empty={
                  str(settings.empty_events) ||
                  "Las próximas fechas se anunciarán aquí."
                }
              />
            );
          if (t === "gallery" || t === "masonry_gallery")
            body = !data.galleries?.length ? (
              <p className="empty-state">
                {str(settings.empty_gallery) ||
                  "Las próximas imágenes aparecerán aquí."}
              </p>
            ) : (
              <div className="galleries-container">
                <div
                  className={`card-grid ${t === "masonry_gallery" ? "masonry" : ""}`}
                >
                  {(data.galleries || []).map((g) => {
                    const cover =
                      g.cover_url ||
                      ((g.items as any[])?.[0]?.url as string) ||
                      "";
                    const items = ((g.items as any[]) || []);
                    return (
                      <article key={str(g.id)} className="gallery-album-card">
                        <Link href={`/galeria/${g.slug}`}>
                          <Cover src={cover} alt={str(g.title)} />
                          <div className="album-card-header">
                            <h3>{str(g.title)}</h3>
                            {items.length > 0 && (
                              <span className="album-items-count">
                                {items.length} {items.length === 1 ? "foto" : "fotos"}
                              </span>
                            )}
                          </div>
                        </Link>
                        <DemoTag record={g} />
                      </article>
                    );
                  })}
                </div>

                {/* Direct photo stream from published galleries */}
                {(() => {
                  const allPhotos = (data.galleries || []).flatMap((g) =>
                    (((g.items as any[]) || []).map((item) => ({
                      ...item,
                      gallerySlug: g.slug,
                    })))
                  );
                  if (allPhotos.length === 0) return null;
                  return (
                    <div className="gallery-live-stream">
                      <div className="gallery-detail">
                        {allPhotos.map((item, i) => (
                          <figure key={i} className="gallery-stream-figure">
                            {safeUrl(item.url) && (
                              <Link href={`/galeria/${item.gallerySlug}`}>
                                <Image
                                  src={safeUrl(item.url)}
                                  alt={str(item.alt_text || item.caption || "Fotografía de Leymar")}
                                  width={1200}
                                  height={1500}
                                  sizes="(max-width: 640px) 90vw, 45vw"
                                  className="gallery-stream-photo"
                                />
                              </Link>
                            )}
                            {item.caption && (
                              <figcaption>{str(item.caption)}</figcaption>
                            )}
                          </figure>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          if (t === "press_grid")
            body = (data.press_items || []).length ? (
              <div className="card-grid">
                {data.press_items.map((p) => (
                  <article className="press-card" key={str(p.id)}>
                    <p className="eyebrow">{str(p.publication)}</p>
                    <h3>{str(p.title)}</h3>
                    <p>{str(p.excerpt)}</p>
                    <DemoTag record={p} />
                    {safeUrl(p.url) && (
                      <a
                        className="text-link"
                        href={safeUrl(p.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <T text={"LEER PUBLICACIÓN"} />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty-state">
                {str(settings.empty_press) ||
                  "Las próximas publicaciones aparecerán aquí."}
              </p>
            );
          if (t === "logo_cloud")
            body = (
              <div className="logo-cloud">
                {(c.images || "")
                  .split("\n")
                  .filter((s) => safeUrl(s))
                  .map((src, i) => (
                    <Image
                      key={i}
                      src={safeUrl(src)}
                      alt={(c.labels || "").split("\n")[i] || "Logo"}
                      width={180}
                      height={90}
                    />
                  ))}
              </div>
            );
          if (t === "stats")
            body = (
              <div className="stats-grid">
                {(c.items || "")
                  .split("\n")
                  .filter(Boolean)
                  .map((item, i) => (
                    <div key={i}>
                      <strong>{item.split("|")[0]}</strong>
                      <span>{item.split("|")[1]}</span>
                    </div>
                  ))}
              </div>
            );
          if (t === "social_links")
            body = (
              <div className="social-links">
                {(data.social_links || []).map((s) => (
                  <a
                    key={str(s.id)}
                    href={safeUrl(s.url, "/")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {str(s.label || s.platform)}
                  </a>
                ))}
                {!data.social_links?.length && (
                  <p className="muted">
                    <T text={"Los enlaces oficiales se publicarán aquí."} />
                  </p>
                )}
              </div>
            );
          if (t === "newsletter")
            body = (
              <NewsletterForm
                available={formsAvailable}
                success={str(settings.newsletter_success)}
              />
            );
          if (t === "contact")
            body = (
              <ContactForm
                available={formsAvailable}
                success={str(settings.contact_success)}
              />
            );
          if (t === "cta") body = <Action content={c} />;
          if (t === "custom_html") body = <Rich html={c.html} />;
          return (
            <section
              key={b.id}
              id={index === 1 ? "after-hero" : `section-${b.id}`}
              className={`site-section section-${t} layout-${b.styles.layout || "wide"}`}
              style={style}
            >
              <Reveal enabled={theme.animations}>
                <div className="section-heading">
                  {c.subtitle && <p className="eyebrow">{c.subtitle}</p>}
                  {c.title &&
                    (pageHeading && index === 0 ? (
                      <h1>{c.title}</h1>
                    ) : (
                      <h2>{c.title}</h2>
                    ))}
                </div>
                {body}
              </Reveal>
            </section>
          );
        })}
    </>
  );
}
function Action({ content: c }: { content: Record<string, string> }) {
  return c.cta_label && safeUrl(c.cta_url) ? (
    <Link className="button" href={safeUrl(c.cta_url)}>
      {c.cta_label}
    </Link>
  ) : null;
}
