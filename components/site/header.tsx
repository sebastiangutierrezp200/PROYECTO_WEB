"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import {
  Home,
  UserRound,
  Disc3,
  Clapperboard,
  CalendarDays,
  Images,
  Newspaper,
  Send,
  Link2,
} from "lucide-react";
import { safeUrl, str } from "@/lib/utils";
import { normalizeLeymarCase } from "@/lib/utils/brand";
import type { RecordData } from "@/types/cms";
import { useTranslation } from "./language";
import { LeymarPhrase } from "./leymar-wordmark";

export function Header({
  items,
  logo,
  name,
  sticky,
}: {
  items: RecordData[];
  logo: string;
  name: string;
  sticky: boolean;
}) {
  const t = useTranslation();
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const normalizedPathname = (pathname || "/").toLowerCase();

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const activePath = (pendingHref || normalizedPathname).toLowerCase();
  const isNavActive = (rawUrl: unknown) => {
    const url = safeUrl(rawUrl, "/").toLowerCase();
    if (url === "/") return activePath === "/";
    return activePath === url || activePath.startsWith(`${url}/`);
  };

  const links = items.filter((n) => !n.parent_id);
  const brandName = normalizeLeymarCase(name);
  const icons: Record<string, typeof Home> = {
    "/": Home,
    "/leymar": UserRound,
    "/musica": Disc3,
    "/videos": Clapperboard,
    "/conciertos": CalendarDays,
    "/galeria": Images,
    "/prensa": Newspaper,
    "/contacto": Send,
  };

  return (
    <>
      <header className={`site-header ${sticky ? "sticky" : ""}`}>
        <Link
          className="brand"
          href="/"
          prefetch={true}
          onClick={() => setPendingHref("/")}
          aria-label={`${brandName}, inicio`}
          style={
            logo
              ? ({
                  "--logo-mask": `url("${safeUrl(logo)}")`,
                } as CSSProperties)
              : undefined
          }
        >
          {logo ? (
            <span className="brand-logo-fx">
              <Image
                src={safeUrl(logo)}
                alt={brandName}
                width={150}
                height={50}
              />
              <span className="brand-logo-sheen" aria-hidden="true" />
            </span>
          ) : (
            <LeymarPhrase text={brandName} />
          )}
          <span className="brand-dot">®</span>
        </Link>
      </header>

      {/* Unified Floating Icon Dock: Identical right-edge floating rail on Web & Mobile */}
      <div className="floating-rail-wrapper">
        <nav className="desktop-nav" aria-label={t("Navegación principal")}>
          {links.map((n, i) => {
            const label = normalizeLeymarCase(str(n.label));
            return items.some((child) => child.parent_id === n.id) ? (
              <details className="nav-group" key={str(n.id) || i}>
                <summary>{label}</summary>
                <div>
                  <Link href={safeUrl(n.url, "/")}>{label}</Link>
                  {items
                    .filter((child) => child.parent_id === n.id)
                    .map((child) => (
                      <Link
                        key={str(child.id)}
                        href={safeUrl(child.url, "/")}
                        target={str(child.target) || undefined}
                        rel="noopener noreferrer"
                      >
                        {normalizeLeymarCase(str(child.label))}
                      </Link>
                    ))}
                </div>
              </details>
            ) : (
              <Link
                key={str(n.id) || i}
                prefetch={true}
                className={isNavActive(n.url) ? "active" : ""}
                aria-label={label}
                aria-current={isNavActive(n.url) ? "page" : undefined}
                title={label}
                href={safeUrl(n.url, "/")}
                target={str(n.target) || undefined}
                rel={n.target === "_blank" ? "noopener noreferrer" : undefined}
                onClick={() => {
                  if (n.target !== "_blank") {
                    setPendingHref(safeUrl(n.url, "/"));
                  }
                }}
              >
                {(() => {
                  const Icon = icons[str(n.url)] || Link2;
                  return (
                    <Icon
                      className="isak-nav-icon"
                      size={18}
                      aria-hidden="true"
                    />
                  );
                })()}
                <span className="isak-nav-label">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
