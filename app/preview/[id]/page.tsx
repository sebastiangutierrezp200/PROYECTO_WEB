import { requireUser } from "@/lib/auth";
import { getPublicData, getTheme, getSettings } from "@/lib/queries/public";
import { SectionRenderer } from "@/components/sections/renderer";
import { notFound } from "next/navigation";
import type { Block } from "@/types/cms";
import type { CSSProperties } from "react";
import { IsakFrame } from "@/components/site/isak-frame";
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
  const [data, theme, settings] = await Promise.all([
    getPublicData(),
    getTheme(),
    getSettings(),
  ]);
  return (
    <IsakFrame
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
        blocks={page.sections as Block[]}
        data={data}
        theme={theme}
        settings={settings}
        formsAvailable={false}
      />
    </IsakFrame>
  );
}
