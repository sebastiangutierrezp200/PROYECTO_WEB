import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { SiteEffects } from "@/components/site/effects";
import { NewsletterForm } from "@/components/site/forms";
import { configured } from "@/lib/supabase/server";
import { Header } from "@/components/site/header";
import { IsakFrame } from "@/components/site/isak-frame";
import { SmoothScroll } from "@/components/site/motion";
import { getPublicData, getTheme, getSettings } from "@/lib/queries/public";
import { str, safeUrl } from "@/lib/utils";
import { normalizeLeymarCase } from "@/lib/utils/brand";
import { getLocale } from "@/lib/locale-server";
import { translate } from "@/lib/i18n";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const theme = await getTheme();
  return { icons: { icon: safeUrl(theme.favicon, "/favicon.svg") } };
}
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [data, theme, settings] = await Promise.all([
    getPublicData(),
    getTheme(),
    getSettings(),
  ]);
  const items = data.navigation_items || [];
  const locale = await getLocale();
  const footerItems = items.filter((n) => n.location === "footer");
  const style = {
    "--primary": theme.primary,
    "--yellow": theme.secondary,
    "--bg": theme.background,
    "--ink": theme.light,
    "--accent": theme.accent,
    "--radius": `${theme.radius}px`,
    "--space": `${theme.spacing}px`,
    "--heading-font": theme.heading_font,
    "--body-font": theme.body_font,
    fontSize: `${theme.base_size}px`,
  } as CSSProperties;
  return (
    <IsakFrame
      locale={locale}
      theme={theme}
      settings={settings}
      socials={data.social_links || []}
      style={style}
    >
      <a href="#main" className="skip-link">
        {translate("Ir al contenido", locale)}
      </a>
      <Header
        items={items.filter((n) => n.location === "header")}
        logo={theme.logo}
        name={str(settings.name) || "LEYMAR"}
        sticky={theme.header_sticky}
      />
      <SmoothScroll enabled={theme.smooth_scroll} />
      <SiteEffects
        cursor={theme.cursor}
        loader={theme.loader}
        enabled={theme.animations}
      />
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="footer-top">
          <Link href="/" prefetch={true} className="footer-brand">
            {safeUrl(theme.alternate_logo) ? (
              <Image
                src={safeUrl(theme.alternate_logo)}
                alt={str(settings.name) || "LEYMAR"}
                width={200}
                height={80}
                unoptimized
              />
            ) : (
              str(settings.name) || "LEYMAR"
            )}
          </Link>
          <p>{str(settings.tagline)}</p>
        </div>
        <nav aria-label="Pie de página">
          {(footerItems.length ? footerItems : items).map((n, i) => (
            <Link href={safeUrl(n.url, "/")} prefetch={true} key={i}>
              {normalizeLeymarCase(str(n.label))}
            </Link>
          ))}
        </nav>
        {(data.social_links || []).length > 0 && (
          <div className="footer-social">
            {data.social_links.map((s) => (
              <a
                href={safeUrl(s.url)}
                key={str(s.id)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {str(s.label || s.platform)}
              </a>
            ))}
          </div>
        )}
        {settings.footer_newsletter === true && (
          <NewsletterForm
            available={true}
            success={str(settings.newsletter_success)}
          />
        )}
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {theme.footer_text}
          </span>
          {!!settings.show_demo_notice && (
            <span className="demo-tag">{str(settings.demo_notice)}</span>
          )}
        </div>
      </footer>
    </IsakFrame>
  );
}
