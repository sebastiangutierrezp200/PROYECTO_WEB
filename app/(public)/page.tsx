import { SectionRenderer } from "@/components/sections/renderer";
import {
  getPage,
  getPublicData,
  getSettings,
  getTheme,
} from "@/lib/queries/public";
import { configured } from "@/lib/supabase/server";
import { pageMetadata, jsonLd } from "@/lib/seo";
export async function generateMetadata() {
  return pageMetadata(await getPage("inicio"), "/");
}
export default async function Home() {
  const [page, data, theme, settings] = await Promise.all([
    getPage("inicio"),
    getPublicData(),
    getTheme(),
    getSettings(),
  ]);
  return (
    <>
      {jsonLd({
        "@context": "https://schema.org",
        "@type": "MusicGroup",
        name: "LEYMAR",
        genre: ["Salsa", "Pop", "Ritmos colombianos"],
        url: process.env.NEXT_PUBLIC_SITE_URL,
      })}
      {page ? (
        <SectionRenderer
          blocks={page.sections || []}
          data={data}
          theme={theme}
          settings={settings}
          formsAvailable={
            configured() && !!process.env.SUPABASE_SERVICE_ROLE_KEY
          }
        />
      ) : (
        <section className="site-section">
          <h1>LEYMAR</h1>
          <p>El sitio está en preparación.</p>
        </section>
      )}
    </>
  );
}
