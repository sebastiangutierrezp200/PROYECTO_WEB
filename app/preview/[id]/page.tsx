import { requireUser } from "@/lib/auth";
import { getPublicData, getTheme, getSettings } from "@/lib/queries/public";
import { SectionRenderer } from "@/components/sections/renderer";
import { notFound } from "next/navigation";
import type { Block } from "@/types/cms";
import type { CSSProperties } from "react";
import { IsakFrame } from "@/components/site/isak-frame";
import { getLocale } from "@/lib/locale-server";
import { localize } from "@/lib/i18n";
export const metadata = {
  title: "Vista previa privada",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { db } = await requireUser();
  const { id } = await params;
  const { data: page } = await db
    .from("pages")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!page) notFound();
  const locale = await getLocale();
  const [data, theme, settings] = await Promise.all([
    getPublicData(),
    getTheme(),
    getSettings(),
  ]);
  return (
    <IsakFrame
      locale={locale}
      theme={theme}
      settings={settings}
      socials={data.social_links || []}
      style={
        {
          "--primary": theme.primary,
          "--yellow": theme.secondary,
          "--bg": theme.background,
          "--ink": theme.light,
          "--accent": theme.accent,
          "--heading-font": theme.heading_font,
          "--body-font": theme.body_font,
          "--radius": `${theme.radius}px`,
          "--space": `${theme.spacing}px`,
        } as CSSProperties
      }
    >
      <div className="preview-banner" id="main">
        Vista previa privada · cambios guardados sin publicar
      </div>
      <SectionRenderer
        blocks={localize(page.sections as Block[], locale)}
        data={data}
        theme={theme}
        settings={settings}
        formsAvailable={false}
      />
    </IsakFrame>
  );
}
