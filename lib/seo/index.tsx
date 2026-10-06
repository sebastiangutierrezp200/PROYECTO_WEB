import type { Metadata } from "next";
import type { RecordData } from "@/types/cms";
import { str, safeUrl } from "@/lib/utils";
export function pageMetadata(
  page: RecordData | undefined,
  path: string,
): Metadata {
  if (!page) return {};
  const title = str(page.seo_title || page.title);
  const description =
    str(page.seo_description || page.excerpt) ||
    "LEYMAR · La psicóloga de la salsa.";
  const image = safeUrl(page.og_image);
  return {
    title: { absolute: title.includes("LEYMAR") ? title : `${title} · LEYMAR` },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}
export function jsonLd(data: Record<string, unknown>) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replaceAll("<", "\\u003c"),
      }}
    />
  );
}
