import type { MetadataRoute } from "next";
import { getPublicData } from "@/lib/queries/public";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await getPublicData();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return [
    ["pages", ""],
    ["releases", "musica/"],
    ["events", "conciertos/"],
    ["galleries", "galeria/"],
  ].flatMap(([table, prefix]) =>
    (d[table] || []).map((r) => ({
      url: `${origin}/${prefix}${r.slug === "inicio" ? "" : r.slug}`,
      lastModified: r.updated_at ? new Date(String(r.updated_at)) : undefined,
    })),
  );
}
