import Link from "next/link";
import { LogOut, ExternalLink, Disc3 } from "lucide-react";
import { navigation, entities } from "@/lib/registry";
import { can } from "@/lib/permissions";
import { logout } from "@/lib/actions/auth";
import type { Role } from "@/types/cms";
export function AdminShell({
  children,
  name,
  role,
}: {
  children: React.ReactNode;
  name: string;
  role: Role;
}) {
  const links = navigation.filter((n) =>
    can(
      role,
      entities[n.key]?.category ||
        (["appearance", "settings", "users"].includes(n.key)
          ? n.key
          : "content"),
    ),
  );
  const nav = (
    <nav aria-label="Administración">
      {links.map((n) => (
        <Link key={n.key} href={`/admin${n.key ? "/" + n.key : ""}`}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-logo">
          <Disc3 />
          LEYMAR<span>STUDIO</span>
        </Link>
        {nav}
        <div className="sidebar-bottom">
          <Link href="/" target="_blank">
            <ExternalLink size={15} />
            Ver sitio
          </Link>
          <form action={logout}>
            <button className="icon-button">
              <LogOut size={15} />
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <details className="admin-mobile-nav">
            <summary>Menú</summary>
            {nav}
          </details>
          <span>LEYMAR / ADMINISTRACIÓN</span>
          <span>
            {name} <small>{role.replace("_", " ")}</small>
          </span>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
