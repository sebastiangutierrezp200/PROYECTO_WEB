import type { RecordData } from "@/types/cms";
import { str } from "@/lib/utils";

const PAGE_SLUG_ALIASES: Record<string, string> = {
  home: "inicio",
  inicio: "inicio",
  index: "inicio",
  leymar: "leymar",
  "ley-mar": "leymar",
  "soy-leymar": "leymar",
  soyleymar: "leymar",
  biografia: "leymar",
  biography: "leymar",
  historia: "leymar",
  artista: "leymar",
  artist: "leymar",
  about: "leymar",
  bio: "leymar",
  musica: "musica",
  music: "musica",
  discografia: "musica",
  canciones: "musica",
  videos: "videos",
  video: "videos",
  conciertos: "conciertos",
  events: "conciertos",
  shows: "conciertos",
  live: "conciertos",
  tour: "conciertos",
  galeria: "galeria",
  gallery: "galeria",
  fotos: "galeria",
  photos: "galeria",
  prensa: "prensa",
  press: "prensa",
  noticias: "prensa",
  contacto: "contacto",
  contact: "contacto",
};

const TABLE_BY_PREFIX: Record<string, { table: string; canonicalPrefix: string }> = {
  musica: { table: "releases", canonicalPrefix: "musica" },
  music: { table: "releases", canonicalPrefix: "musica" },
  conciertos: { table: "events", canonicalPrefix: "conciertos" },
  events: { table: "events", canonicalPrefix: "conciertos" },
  shows: { table: "events", canonicalPrefix: "conciertos" },
  live: { table: "events", canonicalPrefix: "conciertos" },
  galeria: { table: "galleries", canonicalPrefix: "galeria" },
  gallery: { table: "galleries", canonicalPrefix: "galeria" },
};

const KNOWN_LOCALES = new Set(["es", "en"]);

export function normalizeRouteSlug(rawSegment: string): string {
  try {
    return decodeURIComponent(rawSegment).trim().toLowerCase();
  } catch {
    return rawSegment.trim().toLowerCase();
  }
}

export function normalizePageSlugCandidate(rawSegment: string): string {
  const clean = normalizeRouteSlug(rawSegment);
  return PAGE_SLUG_ALIASES[clean] || clean;
}

export function findPageBySlug(
  pages: RecordData[] | undefined,
  rawSlug: string,
): RecordData | undefined {
  if (!pages?.length) return undefined;
  const normalized = normalizeRouteSlug(rawSlug);
  const canonical = normalizePageSlugCandidate(rawSlug);

  return (
    pages.find((p) => normalizeRouteSlug(str(p.slug)) === normalized) ||
    pages.find((p) => normalizeRouteSlug(str(p.slug)) === canonical) ||
    pages.find((p) => normalizePageSlugCandidate(str(p.slug)) === canonical)
  );
}

export function resolvePublicRoute(
  rawPath: string[],
  data: Record<string, RecordData[]>,
): { table: string; record?: RecordData; canonicalPath: string } {
  let segments = rawPath.map(normalizeRouteSlug).filter(Boolean);
  if (segments.length > 0 && KNOWN_LOCALES.has(segments[0])) {
    segments = segments.slice(1);
  }

  if (segments.length === 0) {
    const home = findPageBySlug(data.pages, "inicio");
    return { table: "pages", record: home, canonicalPath: "/" };
  }

  if (segments.length === 1) {
    const record = findPageBySlug(data.pages, segments[0]);
    const slug = normalizeRouteSlug(str(record?.slug)) || normalizePageSlugCandidate(segments[0]);
    const canonicalPath = slug === "inicio" ? "/" : `/${slug}`;
    return { table: "pages", record, canonicalPath };
  }

  if (segments.length === 2) {
    const prefixInfo = TABLE_BY_PREFIX[segments[0]];
    if (!prefixInfo) {
      return { table: "", canonicalPath: `/${segments.join("/")}` };
    }
    const targetSlug = segments[1];
    const record = data[prefixInfo.table]?.find(
      (r) => normalizeRouteSlug(str(r.slug)) === targetSlug,
    );
    const resolvedSlug = str(record?.slug) || targetSlug;
    return {
      table: prefixInfo.table,
      record,
      canonicalPath: `/${prefixInfo.canonicalPrefix}/${resolvedSlug}`,
    };
  }

  return { table: "", canonicalPath: `/${segments.join("/")}` };
}
