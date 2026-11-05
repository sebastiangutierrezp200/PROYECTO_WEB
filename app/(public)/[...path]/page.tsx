import { T, LocalDate } from "@/components/site/language";
import { notFound, redirect, permanentRedirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getPublicData, getSettings, getTheme } from "@/lib/queries/public";
import { SectionRenderer, Rich, DemoTag } from "@/components/sections/renderer";
import { Embed } from "@/components/site/embed";
import { pageMetadata, jsonLd } from "@/lib/seo";
import { str, safeUrl } from "@/lib/utils";
import { configured } from "@/lib/supabase/server";
import type { PageData, RecordData } from "@/types/cms";
type Props = { params: Promise<{ path: string[] }> };
async function find(path: string[]) {
  const data = await getPublicData();
  const table =
    path.length === 1
      ? "pages"
      : (
          {
            musica: "releases",
            conciertos: "events",
            galeria: "galleries",
          } as Record<string, string>
        )[path[0]];
  const record =
    path.length <= 2
      ? data[table]?.find((r) => r.slug === path[path.length - 1])
      : undefined;
  return { data, table, record };
}
export async function generateMetadata({ params }: Props) {
  const { path } = await params;
  const { record } = await find(path);
  return pageMetadata(record, "/" + path.join("/"));
}
export default async function PublicPage({ params }: Props) {
  const { path } = await params;
  const { data, table, record } = await find(path);
  const route = "/" + path.join("/");
  const rule = data.redirects?.find((r) => r.source_path === route);
  if (rule) {
    const destination = safeUrl(rule.destination_path);
    if (destination && destination !== route) {
      if (Number(rule.status_code) === 308) permanentRedirect(destination);
      else redirect(destination);
    }
  }
  if (!record) notFound();
  const [theme, settings] = await Promise.all([getTheme(), getSettings()]);
  if (table === "pages")
    return (
      <div className="inner-page">
        <SectionRenderer
          pageHeading
          blocks={(record as PageData).sections || []}
          data={data}
          theme={theme}
          settings={settings}
          formsAvailable={
            configured() && !!process.env.SUPABASE_SERVICE_ROLE_KEY
          }
        />
      </div>
    );
  const image = safeUrl(record.cover_url || record.poster_url);
  const tracks = (record.tracks || []) as RecordData[];
  const items = (record.items || []) as RecordData[];
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return (
    <article className="detail-page site-section">
      <Link className="text-link" href={`/${path[0]}`}>
        <T text="VOLVER A" />{" "}
        <T
          text={
            (
              {
                musica: "Música",
                conciertos: "Conciertos",
                galeria: "Galería",
              } as Record<string, string>
            )[path[0]] || path[0]
          }
        />
      </Link>
      <DemoTag record={record} />
      <h1>{str(record.title)}</h1>
      {image && (
        <div className="detail-image">
          <Image
            src={image}
            alt={str(record.title)}
            fill
            priority
            sizes="(max-width: 640px) 90vw, 55vw"
          />
        </div>
      )}
      <Rich html={record.description} />
      {table === "releases" && (
        <>
          <div className="platforms">
            {[
              "spotify",
              "apple_music",
              "youtube",
              "deezer",
              "amazon_music",
              "external",
            ]
              .filter((p) => safeUrl(record[p + "_url"]))
              .map((p) => (
                <a
                  className="button button-outline"
                  href={safeUrl(record[p + "_url"])}
                  key={p}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {p.replaceAll("_", " ").toUpperCase()}
                </a>
              ))}
          </div>
          {tracks.map((t) => (
            <section key={str(t.id)} className="track">
              <h2>
                {str(t.track_number)}. {str(t.title)}{" "}
                <small>{str(t.duration)}</small>
              </h2>
              {safeUrl(t.audio_preview_url) && (
                <audio
                  controls
                  preload="none"
                  src={safeUrl(t.audio_preview_url)}
                />
              )}
              <p>{str(t.credits_text)}</p>
              {!!t.lyrics && (
                <details>
                  <summary>
                    <T text={"Letra"} />
                  </summary>
                  <Rich html={t.lyrics} />
                </details>
              )}
              {!record.is_demo &&
                jsonLd({
                  "@context": "https://schema.org",
                  "@type": "MusicRecording",
                  name: t.title,
                  byArtist: { "@type": "MusicGroup", name: "LEYMAR" },
                })}
            </section>
          ))}
          {safeUrl(record.spotify_url) && (
            <Embed url={str(record.spotify_url)} title={str(record.title)} />
          )}{" "}
          {!record.is_demo &&
            jsonLd({
              "@context": "https://schema.org",
              "@type":
                record.release_type === "single"
                  ? "MusicRecording"
                  : "MusicAlbum",
              name: record.title,
              byArtist: { "@type": "MusicGroup", name: "LEYMAR" },
              datePublished: record.release_date,
              url: origin + route,
            })}
        </>
      )}
      {table === "events" && (
        <>
          <p className="event-date">{<LocalDate value={record.start_at} />}</p>
          <p>
            {[record.venue, record.city, record.country]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p>{str(record.address)}</p>
          {record.sold_out ? (
            <strong>
              <T text={"AGOTADO"} />
            </strong>
          ) : (
            safeUrl(record.ticket_url) && (
              <a
                className="button"
                href={safeUrl(record.ticket_url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {str(record.ticket_label) || <T text="ENTRADAS" />}
              </a>
            )
          )}
          {!record.is_demo &&
            jsonLd({
              "@context": "https://schema.org",
              "@type": "MusicEvent",
              name: record.title,
              startDate: record.start_at,
              endDate: record.end_at,
              eventStatus: "https://schema.org/EventScheduled",
              location: {
                "@type": "Place",
                name: record.venue,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: record.address,
                  addressLocality: record.city,
                  addressCountry: record.country,
                },
              },
              performer: { "@type": "MusicGroup", name: "LEYMAR" },
              url: origin + route,
            })}
        </>
      )}
      {table === "galleries" && (
        <div className="gallery-detail">
          {items.map((item, i) => (
            <figure key={i}>
              {safeUrl(item.url) && (
                <Image
                  src={safeUrl(item.url)}
                  alt={str(item.alt_text)}
                  width={1200}
                  height={1500}
                  sizes="(max-width: 640px) 90vw, 45vw"
                />
              )}
              <figcaption>{str(item.caption)}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {jsonLd({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: origin },
          {
            "@type": "ListItem",
            position: 2,
            name: path[0],
            item: origin + "/" + path[0],
          },
          {
            "@type": "ListItem",
            position: 3,
            name: record.title,
            item: origin + route,
          },
        ],
      })}
    </article>
  );
}
