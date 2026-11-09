"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, type CSSProperties } from "react";
import {
  Menu,
  X,
  Home,
  UserRound,
  Disc3,
  Clapperboard,
  CalendarDays,
  Images,
  Newspaper,
  Send,
  Link2,
  ChevronUp,
} from "lucide-react";
import { safeUrl, str } from "@/lib/utils";
import type { RecordData } from "@/types/cms";
import { useTranslation } from "./language";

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
  const [open, setOpen] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const t = useTranslation();
  const pathname = usePathname();
  const links = items.filter((n) => !n.parent_id);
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
    <header className={`site-header ${sticky ? "sticky" : ""}`}>
      <Link
        className="brand"
        href="/"
        aria-label={`${name}, inicio`}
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
            <Image src={safeUrl(logo)} alt={name} width={150} height={50} />
            <span className="brand-logo-sheen" aria-hidden="true" />
          </span>
        ) : (
          name
        )}
        <span className="brand-dot">®</span>
      </Link>

      {/* Unified Floating Icon Dock: Works on Web AND Mobile */}
      <div
        className={`floating-rail-wrapper ${
          dockExpanded ? "is-dock-open" : "is-dock-collapsed"
        } ${open ? "is-mobile-labels-open" : ""}`}
      >
        <button
          type="button"
          className="floating-dock-toggle"
          onClick={() => setDockExpanded((v) => !v)}
          aria-label={dockExpanded ? "Minimizar menú flotante" : "Desplegar menú flotante"}
          title={dockExpanded ? "Minimizar menú" : "Desplegar menú"}
        >
          {dockExpanded ? <ChevronUp size={16} /> : <Menu size={17} />}
        </button>

        <nav className="desktop-nav" aria-label={t("Navegación principal")}>
          {links.map((n, i) =>
            items.some((child) => child.parent_id === n.id) ? (
              <details className="nav-group" key={str(n.id) || i}>
                <summary>{str(n.label)}</summary>
                <div>
                  <Link href={safeUrl(n.url, "/")}>{str(n.label)}</Link>
                  {items
                    .filter((child) => child.parent_id === n.id)
                    .map((child) => (
                      <Link
                        key={str(child.id)}
                        href={safeUrl(child.url, "/")}
                        target={str(child.target) || undefined}
                        rel="noopener noreferrer"
                      >
                        {str(child.label)}
                      </Link>
                    ))}
                </div>
              </details>
            ) : (
              <Link
                key={str(n.id) || i}
                className={pathname === n.url ? "active" : ""}
                aria-label={str(n.label)}
                aria-current={pathname === n.url ? "page" : undefined}
                title={str(n.label)}
                href={safeUrl(n.url, "/")}
                onClick={() => setOpen(false)}
                target={str(n.target) || undefined}
                rel={n.target === "_blank" ? "noopener noreferrer" : undefined}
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
                <span className="isak-nav-label">{str(n.label)}</span>
              </Link>
            ),
          )}
        </nav>
      </div>

      {/* Top right button on mobile: toggles the floating icon menu with labels */}
      <button
        className={`mobile-menu-button icon-button ${open ? "is-active" : ""}`}
        onClick={() => {
          setDockExpanded(true);
          setOpen((v) => !v);
        }}
        aria-label={t("Abrir menú")}
        aria-expanded={open}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Floating Glass Icon Dropdown on Mobile when "Abrir menú" is tapped */}
      {open && (
        <>
          <div
            className="mobile-floating-backdrop"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <nav
            className="mobile-nav mobile-floating-icon-menu"
            aria-label={t("Navegación móvil")}
          >
            <div className="mobile-floating-menu-header">
              <span className="mobile-floating-menu-dot" />
              <span>NAVEGACIÓN RÁPIDA</span>
            </div>
            {links.map((n, i) => {
              const Icon = icons[str(n.url)] || Link2;
              const isActive = pathname === n.url;
              return (
                <Link
                  href={safeUrl(n.url, "/")}
                  onClick={() => setOpen(false)}
                  key={str(n.id) || i}
                  className={`mobile-floating-item ${isActive ? "active" : ""}`}
                >
                  <span className="mobile-floating-icon">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <span className="mobile-floating-text">{str(n.label)}</span>
                </Link>
              );
            })}
          </nav>
        </>
      )}
    </header>
  );
}
