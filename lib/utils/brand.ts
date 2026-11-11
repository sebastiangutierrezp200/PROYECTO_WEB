import type { RecordData } from "@/types/cms";

const SKIP_KEYS = new Set([
  "id",
  "slug",
  "url",
  "href",
  "src",
  "email",
  "parent_id",
  "page_id",
  "menu_id",
  "logo",
  "alternate_logo",
  "favicon",
  "sidebar_image",
  "hero_video",
  "hero_mobile_video",
  "hero_poster",
  "image",
  "video",
  "mobile_video",
  "cover_url",
  "thumbnail_url",
  "video_url",
  "audio_preview_url",
  "ticket_url",
  "spotify_url",
  "apple_music_url",
  "youtube_url",
  "cta_url",
  "secondary_url",
  "sidebar_cta_url",
  "sidebar_secondary_url",
  "storage_path",
  "file_name",
  "avatar_url",
  "mime_type",
  "target",
  "location",
  "type",
  "status",
]);

function replaceLeymarInText(chunk: string): string {
  return chunk.replace(
    /(^|[^\p{L}\p{N}/@.\-_])(?:Ley[\s\u00A0]+Mar|LeyMar|Leymar|LEY[\s\u00A0]+MAR|ley[\s\u00A0]+mar|leymar)(?=$|[^\p{L}\p{N}/@.\-_]|\.(?![\p{L}\p{N}]))/gu,
    "$1LEYMAR",
  );
}

/** Normalizes any mixed-case/spaced artist name variants ("LeyMar", "Ley Mar", "Leymar") to "LEYMAR". */
export function normalizeLeymarCase(input: string): string {
  if (!input) return input;
  if (!input.includes("<")) return replaceLeymarInText(input);
  return input
    .split(/(<[^>]*>)/g)
    .map((part) => (part.startsWith("<") ? part : replaceLeymarInText(part)))
    .join("");
}

/** Recursively normalizes stored public CMS strings without touching URLs, emails, paths, or IDs. */
export function normalizePublicBrandData<T>(value: T, key?: string): T {
  if (key && SKIP_KEYS.has(key)) return value;
  if (typeof value === "string") {
    return normalizeLeymarCase(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => normalizePublicBrandData(item)) as T;
  }
  if (value && typeof value === "object") {
    const obj = value as RecordData;
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [k, normalizePublicBrandData(v, k)]),
    ) as T;
  }
  return value;
}
