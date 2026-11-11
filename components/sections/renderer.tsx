import { T, LocalDate } from "@/components/site/language";
/* This is a request-rendered Server Component: visibility is evaluated against server time. */
/* eslint-disable react-hooks/purity */
import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import { Play, Disc3, Music2 } from "lucide-react";
import type { Block, RecordData, Theme } from "@/types/cms";
import { str, safeUrl } from "@/lib/utils";
import { normalizeLeymarCase } from "@/lib/utils/brand";
import { cleanHtml } from "@/lib/utils/sanitize";
import { LeymarPhrase, LeymarWordmark } from "@/components/site/leymar-wordmark";
import { Hero } from "@/components/site/hero";
import { Reveal } from "@/components/site/motion";
import { Embed } from "@/components/site/embed";
import { GalleryShowcase, VideoShowcase } from "@/components/site/showcase";
import { ContactForm, NewsletterForm } from "@/components/site/forms";
import {
  EditorialStorySection,
  BiographyAccordionDeck,
} from "@/components/site/editorial-story";
import { SpotifyVinylShowcase } from "@/components/site/music-player";
export function Rich({ html }: { html: unknown }) {
  return (
    <div
      className="rich-text"
      dangerouslySetInnerHTML={{
        __html: cleanHtml(normalizeLeymarCase(str(html))),
      }}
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
export function MusicCards({
  records,
  showDeck = true,
}: {
  records: RecordData[];
  showDeck?: boolean;
}) {
  return <SpotifyVinylShowcase records={records} showDeck={showDeck} />;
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
  const enabledBlocks = blocks.filter(
    (b) =>
      b.enabled &&
      (!b.starts_at || new Date(b.starts_at).getTime() <= now) &&
      (!b.ends_at || new Date(b.ends_at).getTime() > now),
  );
  const richTextBlocks = enabledBlocks.filter((b) => b.type === "rich_text");
  const firstRichTextId = richTextBlocks[0]?.id;
  const isMultiChapterBio = richTextBlocks.length >= 2;
  const hasHeroFirst =
    enabledBlocks[0]?.type === "hero_video" ||
    enabledBlocks[0]?.type === "hero_image";

  return (
    <>
      {enabledBlocks.map((b, index) => {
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
            paddingTop:
              pageHeading && index === 0
                ? "12px"
                : b.styles.padding === undefined
                  ? undefined
                  : `${Math.min(b.styles.padding, 56)}px`,
            paddingBottom:
              b.styles.padding === undefined
                ? undefined
                : `${Math.min(b.styles.padding, 56)}px`,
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
          const hasMusicReleaseBlock = enabledBlocks.some(
            (eb) => eb.type === "music_release",
          );
          if (t === "music_grid" && hasMusicReleaseBlock) {
            return null;
          }
          if (
            t === "image_text" &&
            !safeUrl(c.image) &&
            richTextBlocks.length > 0
          ) {
            return null;
          }
          if (
            hasHeroFirst &&
            (t === "events" || t === "event_featured") &&
            !(data.events || []).length
          ) {
            return null;
          }
          if (
            hasHeroFirst &&
            t === "press_grid" &&
            !(data.press_items || []).length
          ) {
            return null;
          }
          if (t === "music_grid")
            body = releases.length ? (
              <MusicCards
                records={releases}
                showDeck={!hasMusicReleaseBlock}
              />
            ) : (
              <p className="empty-state">
                {str(settings.empty_music) ||
                  "Los próximos lanzamientos aparecerán aquí."}
              </p>
            );
          if (t === "music_release") {
            body = releases.length ? (
              <SpotifyVinylShowcase records={releases} showDeck={true} />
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
                        unoptimized
                        sizes="(max-width: 640px) 90vw, 45vw"
                      />
                    </div>
                  ) : (
                    <div className="type-panel" aria-hidden="true">
                      <LeymarWordmark />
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
                  unoptimized
                  sizes="90vw"
                />
              </div>
            ) : null;
          if (t === "video")
            body = (
              <VideoShowcase
                videos={data.videos || []}
                fallbackVideoUrl={c.video}
                fallbackPosterUrl={c.image}
                fallbackBody={c.body}
              />
            );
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
            body = (
              <GalleryShowcase
                galleries={data.galleries || []}
                emptyText={
                  str(settings.empty_gallery) ||
                  "Las próximas imágenes aparecerán aquí."
                }
              />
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
          const sectionId =
            index === 1 && hasHeroFirst ? "after-hero" : `section-${b.id}`;
          if (t === "rich_text") {
            if (isMultiChapterBio) {
              if (b.id !== firstRichTextId) return null;
              return (
                <section
                  key={b.id}
                  id={sectionId}
                  className={`site-section section-${t} section-editorial-showcase layout-${b.styles.layout || "wide"}`}
                  style={style}
                >
                  <Reveal enabled={theme.animations}>
                    <BiographyAccordionDeck
                      pageHeading={pageHeading && index === 0}
                      items={richTextBlocks.map((rb) => ({
                        id: rb.id,
                        title: str(rb.content.title),
                        subtitle: str(rb.content.subtitle),
                        bodyHtml: str(rb.content.body),
                        image: str(rb.content.image),
                        imageAlt: str(rb.content.alt),
                        ctaLabel: str(rb.content.cta_label),
                        ctaUrl: str(rb.content.cta_url),
                      }))}
                    />
                  </Reveal>
                </section>
              );
            }
            return (
              <section
                key={b.id}
                id={sectionId}
                className={`site-section section-${t} section-editorial-showcase layout-${b.styles.layout || "wide"}`}
                style={style}
              >
                <Reveal enabled={theme.animations}>
                  <EditorialStorySection
                    blockId={b.id}
                    index={index}
                    pageHeading={pageHeading}
                    title={c.title}
                    subtitle={c.subtitle}
                    bodyHtml={c.body}
                    image={c.image}
                    imageAlt={c.alt}
                    actionSlot={<Action content={c} />}
                  />
                </Reveal>
              </section>
            );
          }
          return (
            <section
              key={b.id}
              id={sectionId}
              className={`site-section section-${t} layout-${b.styles.layout || "wide"}`}
              style={style}
            >
              <Reveal enabled={theme.animations}>
                <div className="section-heading">
                  {c.subtitle && (
                    <p className="eyebrow">{normalizeLeymarCase(c.subtitle)}</p>
                  )}
                  {c.title &&
                    (pageHeading && index === 0 ? (
                      <h1>
                        <LeymarPhrase text={c.title} />
                      </h1>
                    ) : (
                      <h2>
                        <LeymarPhrase text={c.title} />
                      </h2>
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
    <Link className="button" href={safeUrl(c.cta_url)} prefetch={true}>
      {c.cta_label}
    </Link>
  ) : null;
}
