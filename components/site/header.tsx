"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Modal } from "@/components/ui/dialog";
import { safeUrl, str } from "@/lib/utils";
import type { RecordData } from "@/types/cms";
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
  const pathname = usePathname();
  const links = items.filter((n) => !n.parent_id);
  return (
    <header className={`site-header ${sticky ? "sticky" : ""}`}>
      <Link className="brand" href="/" aria-label={`${name}, inicio`}>
        {logo ? (
          <Image src={safeUrl(logo)} alt={name} width={150} height={50} />
        ) : (
          name
        )}
        <span className="brand-dot">®</span>
      </Link>
      <nav className="desktop-nav" aria-label="Navegación principal">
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
              href={safeUrl(n.url, "/")}
              target={str(n.target) || undefined}
              rel={n.target === "_blank" ? "noopener noreferrer" : undefined}
            >
              {str(n.label)}
            </Link>
          ),
        )}
      </nav>
      <button
        className="mobile-menu-button icon-button"
        onClick={() => setOpen(true)}
        aria-label="Abrir menú"
      >
        <Menu />
      </button>
      <Modal open={open} onOpenChange={setOpen} title="LEYMAR">
        <nav className="mobile-nav" aria-label="Navegación móvil">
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
