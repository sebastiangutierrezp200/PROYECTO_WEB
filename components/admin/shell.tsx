import Link from "next/link";
import Image from "next/image";
import {
  LogOut,
  ExternalLink,
  Sparkles,
  ShieldCheck,
  Upload,
  Music,
  Video,
  Plus,
} from "lucide-react";
import { navigation, entities } from "@/lib/registry";
import { can } from "@/lib/permissions";
import { logout } from "@/lib/actions/auth";
import { SidebarNav } from "./sidebar-nav";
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
  const allowedKeys = navigation
    .filter((n) =>
      can(
        role,
        entities[n.key]?.category ||
          (["appearance", "settings", "users"].includes(n.key)
            ? n.key
            : "content"),
      ),
    )
    .map((n) => n.key);

  return (
    <div className="admin-shell">
      {/* Ambient Background Glow Orbs */}
      <div className="admin-ambient-bg" aria-hidden="true">
        <span className="ambient-orb orb-magenta" />
        <span className="ambient-orb orb-violet" />
        <span className="ambient-orb orb-cyan" />
      </div>

      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand-header">
          <div className="admin-logo-container">
            <Image
              src="/brand/leymar-logo.png"
              alt="LEYMAR Logo"
              width={148}
              height={42}
              style={{ width: "auto", height: "auto", maxHeight: "42px" }}
              className="admin-brand-logo-img"
              priority
            />
          </div>
          <div className="admin-studio-badge">
            <Sparkles size={11} className="badge-sparkle" />
            <span>CREATIVE STUDIO PRO</span>
          </div>
        </Link>

        <div className="admin-sidebar-scroll">
          <SidebarNav allowedKeys={allowedKeys} />
        </div>

        <div className="sidebar-bottom">
          <Link href="/" target="_blank" className="view-site-link">
            <ExternalLink size={15} />
            <span>Ver sitio oficial en vivo</span>
          </Link>
          <form action={logout}>
            <button className="icon-button logout-btn" title="Cerrar sesión">
              <LogOut size={15} />
              <span>Cerrar sesión</span>
            </button>
          </form>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <details className="admin-mobile-nav">
            <summary>Menú</summary>
            <div className="admin-mobile-dropdown">
              <SidebarNav allowedKeys={allowedKeys} />
            </div>
          </details>

          <div className="admin-topbar-left">
            <span className="live-status-pill">
              <span className="pulse-dot"></span>
              <span>Sincronizado en tiempo real</span>
            </span>

            <div className="topbar-quick-create">
              <Link href="/admin/media" className="topbar-quick-btn">
                <Upload size={13} />
                <span>Subir Foto/Video</span>
              </Link>
              <Link href="/admin/music/new" className="topbar-quick-btn">
                <Music size={13} />
                <span>+ Música</span>
              </Link>
              <Link href="/admin/videos/new" className="topbar-quick-btn">
                <Video size={13} />
                <span>+ Video</span>
              </Link>
            </div>
          </div>

          <div className="admin-topbar-right">
            <Link href="/" target="_blank" className="topbar-view-site">
              <ExternalLink size={14} />
              <span>Abrir Web Oficial</span>
            </Link>
            <div className="user-profile-chip">
              <div className="user-avatar-initials">
                {name.charAt(0).toUpperCase()}
              </div>
              <div className="user-info-text">
                <span className="user-name">{name}</span>
                <span className="user-role-badge">
                  <ShieldCheck size={11} />
                  {role.replace("_", " ")}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
