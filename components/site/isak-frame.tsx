"use client";
import { useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, Disc3, Sun, Moon } from "lucide-react";
import type { Theme, RecordData } from "@/types/cms";
import { safeUrl, str } from "@/lib/utils";
import { normalizeLeymarCase } from "@/lib/utils/brand";
import { LanguageContext, LanguageSwitch } from "./language";
import { LeymarPhrase } from "./leymar-wordmark";
import { FloatingVinylBackground } from "./floating-vinyl";
import { translate, type Locale } from "@/lib/i18n";

// Adapted from the supplied Isak UserSidebar/HomeShell; content comes from LEYMAR CMS.
export function IsakFrame({
  theme,
  settings,
  socials,
  children,
  style,
  locale = "es",
}: {
  theme: Theme;
  settings: Record<string, unknown>;
  socials: RecordData[];
  children: ReactNode;
  style: CSSProperties;
  locale?: Locale;
}) {
  const [mode, setMode] = useState(theme.display_mode || "dark");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const name = normalizeLeymarCase(str(settings.name) || "LEYMAR");
  const photo = safeUrl(theme.sidebar_image || theme.hero_poster);
  const t = (text: string) => translate(text, locale);
  return (
    <LanguageContext.Provider value={locale}>
      <div
        className={`public-site isak-site buttons-${theme.button_style} ${
          isHome ? "is-home-page" : "is-inner-page"
        }`}
        data-mode={mode}
        style={style}
      >
        {theme.animations !== false && <FloatingVinylBackground />}
        <aside className="isak-profile" aria-label={t("Perfil de la artista")}>
          <div className="isak-art" aria-hidden="true">
            <div className="isak-record">
              <Disc3 strokeWidth={0.5} />
            </div>
            <span className="isak-art-letter">
              <img
                src="/brand/leymar-l.png"
                alt=""
                className="isak-art-letter-img"
              />
            </span>
          </div>
          {photo && (
            <div className="isak-portrait-layer">
              <Image
                src={photo}
                alt={theme.sidebar_image_alt || name}
                fill
                priority
                sizes="(min-width: 1100px) 30vw, 90vw"
                className="isak-portrait"
              />
            </div>
          )}
          <div className="isak-profile-shade" />
          <Link
            href="/"
            prefetch={true}
            className="isak-monogram"
            aria-label={`${name}, inicio`}
            style={
              safeUrl(theme.logo)
                ? ({
                    "--logo-mask": `url("${safeUrl(theme.logo)}")`,
                  } as CSSProperties)
                : undefined
            }
          >
            {safeUrl(theme.logo) ? (
              <span className="brand-logo-fx">
                <Image
                  src={safeUrl(theme.logo)}
                  width={420}
                  height={149}
                  sizes="210px"
                  alt={name}
                />
                <span className="brand-logo-sheen" aria-hidden="true" />
              </span>
            ) : (
              <span>
                <img
                  src="/brand/leymar-l.png"
                  alt={name}
                  className="isak-monogram-l"
                />
                <b>®</b>
              </span>
            )}
          </Link>
          <div className="isak-socials">
            {socials
              .filter((s) => safeUrl(s.url))
              .slice(0, 4)
              .map((s) => (
                <a
                  key={str(s.id)}
                  href={safeUrl(s.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={str(s.label || s.platform)}
                  title={str(s.label || s.platform)}
                >
                  {str(s.label || s.platform).slice(0, 2)}
                </a>
              ))}
          </div>
          <span className="isak-side-label">
            <i />
            {theme.sidebar_badge}
          </span>
          <div className="isak-profile-copy">
            <span className="isak-small-label">{theme.sidebar_eyebrow}</span>
            <h2>
              <LeymarPhrase text={name} />
            </h2>
            <p>{str(settings.tagline)}</p>
            {theme.sidebar_description && (
              <p className="isak-profile-description">
                {theme.sidebar_description}
              </p>
            )}
            <div className="isak-profile-actions">
              {safeUrl(theme.sidebar_cta_url) && (
                <Link
                  href={safeUrl(theme.sidebar_cta_url)}
                  prefetch={true}
                  className="isak-pill"
                >
                  <ArrowUpRight size={18} />
                  {theme.sidebar_cta_label}
                </Link>
              )}
              {safeUrl(theme.sidebar_secondary_url) && (
                <Link
                  href={safeUrl(theme.sidebar_secondary_url)}
                  prefetch={true}
                  className="isak-secondary"
                >
                  {theme.sidebar_secondary_label}
                  <ArrowUpRight size={15} />
                </Link>
              )}
            </div>
          </div>
        </aside>
        <div className="isak-content">{children}</div>
        <div className="isak-tools">
          <LanguageSwitch />
          <button
            type="button"
            className="isak-round"
            onClick={() => setMode(mode === "dark" ? "light" : "dark")}
            aria-label={t(
              mode === "dark" ? "Activar tema claro" : "Activar tema oscuro",
            )}
          >
            {mode === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <a
            className="isak-round isak-back-top"
            href="#main"
            aria-label={t("Volver arriba")}
          >
            <ArrowUp size={20} />
          </a>
        </div>
      </div>
    </LanguageContext.Provider>
  );
}
