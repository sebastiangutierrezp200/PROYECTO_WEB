"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, type CSSProperties } from "react";
import {
  Menu,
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
import { Modal } from "@/components/ui/dialog";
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
              target={str(n.target) || undefined}
              rel={n.target === "_blank" ? "noopener noreferrer" : undefined}
            >
              {(() => {
                const Icon = icons[str(n.url)] || Link2;
                return (
                  <Icon
                    className="isak-nav-icon"
                    size={19}
                    aria-hidden="true"
                  />
                );
              })()}
              <span className="isak-nav-label">{str(n.label)}</span>
            </Link>
          ),
        )}
      </nav>
      <button
        className="mobile-menu-button icon-button"
        onClick={() => setOpen(true)}
        aria-label={t("Abrir menú")}
      >
        <Menu />
      </button>
      <Modal open={open} onOpenChange={setOpen} title="LEYMAR">
        <nav className="mobile-nav" aria-label={t("Navegación móvil")}>
          {items.map((n, i) => (
            <Link
              href={safeUrl(n.url, "/")}
              onClick={() => setOpen(false)}
              key={str(n.id) || i}
            >
              {str(n.label)}
            </Link>
          ))}
        </nav>
      </Modal>
    </header>
  );
}
