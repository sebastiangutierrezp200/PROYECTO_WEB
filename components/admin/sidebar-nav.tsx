"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  FileText,
  Disc3,
  Music,
  Video,
  Calendar,
  Images,
  FolderOpen,
  Newspaper,
  Mail,
  Menu,
  X,
  Palette,
  Share2,
  Search,
  Users,
  Settings,
  ChevronDown,
  Sliders,
  ExternalLink,
  Sparkles,
  Upload,
} from "lucide-react";

type GroupItem = {
  key: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string;
};

type Group = {
  title: string;
  items: GroupItem[];
};

const PRIMARY_GROUPS: Group[] = [
  {
    title: "Estudio Principal",
    items: [
      { key: "", label: "Panel Principal", icon: LayoutDashboard },
      { key: "home", label: "Editar Portada Web", icon: Home, badge: "Inicio" },
    ],
  },
  {
    title: "Contenido Oficial",
    items: [
      {
        key: "media",
        label: "Subir Fotos & Videos",
        icon: FolderOpen,
        badge: "Rápido",
      },
      { key: "music", label: "Música & Álbumes", icon: Disc3 },
      { key: "tracks", label: "Canciones & Audios", icon: Music },
      { key: "videos", label: "Videos Oficiales", icon: Video },
      { key: "events", label: "Conciertos & Fechas", icon: Calendar },
      { key: "galleries", label: "Álbumes de Galería", icon: Images },
    ],
  },
  {
    title: "Identidad & Contacto",
    items: [
      { key: "appearance", label: "Diseño & Colores", icon: Palette },
      { key: "social", label: "Redes Sociales", icon: Share2 },
      { key: "messages", label: "Mensajes Recibidos", icon: Mail },
      { key: "settings", label: "Datos del Artista", icon: Settings },
    ],
  },
];

const SECONDARY_ITEMS: GroupItem[] = [
  { key: "pages", label: "Páginas de la Web", icon: FileText },
  { key: "press", label: "Prensa & Noticias", icon: Newspaper },
  { key: "navigation", label: "Menús de Navegación", icon: Menu },
  { key: "seo", label: "Buscadores (SEO)", icon: Search },
  { key: "users", label: "Accesos & Usuarios", icon: Users },
];

export function SidebarNav({
  allowedKeys,
  onNavigate,
}: {
  allowedKeys: string[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  const isCurrent = (key: string) => {
    const target = `/admin${key ? "/" + key : ""}`;
    if (key === "") {
      return pathname === "/admin";
    }
    return pathname === target || pathname.startsWith(target + "/");
  };

  const allowedSet = new Set(allowedKeys);
  const visibleSecondary = SECONDARY_ITEMS.filter((item) =>
    allowedSet.has(item.key),
  );
  const isSecondaryActive = visibleSecondary.some((item) =>
    isCurrent(item.key),
  );
  const [showMore, setShowMore] = useState(isSecondaryActive);

  return (
    <nav className="admin-nav-grouped" aria-label="Navegación del Administrador">
      {PRIMARY_GROUPS.map((group) => {
        const visibleItems = group.items.filter((item) =>
          allowedSet.has(item.key),
        );
        if (visibleItems.length === 0) return null;

        return (
          <div key={group.title} className="admin-nav-group">
            <span className="admin-nav-group-title">{group.title}</span>
            <div className="admin-nav-items">
              {visibleItems.map((item) => {
                const active = isCurrent(item.key);
                const Icon = item.icon;
                const href = `/admin${item.key ? "/" + item.key : ""}`;

                return (
                  <Link
                    key={item.key}
                    href={href}
                    onClick={onNavigate}
                    className={`admin-nav-link ${active ? "active" : ""}`}
                  >
                    <span className="nav-icon-wrap">
                      <Icon size={16} />
                    </span>
                    <span className="nav-label">{item.label}</span>
                    {item.badge && (
                      <span className="nav-badge">{item.badge}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}

      {visibleSecondary.length > 0 && (
        <div className="admin-nav-group admin-nav-more-group">
          <button
            type="button"
            className={`admin-nav-more-toggle ${
              showMore || isSecondaryActive ? "is-open" : ""
            }`}
            onClick={() => setShowMore((v) => !v)}
          >
            <span className="flex items-center gap-2">
              <Sliders size={14} />
              <span>Más herramientas</span>
            </span>
            <ChevronDown
              size={14}
              className={`more-chevron ${
                showMore || isSecondaryActive ? "rotate-180" : ""
              }`}
            />
          </button>

          {(showMore || isSecondaryActive) && (
            <div className="admin-nav-items mt-1">
              {visibleSecondary.map((item) => {
                const active = isCurrent(item.key);
                const Icon = item.icon;
                const href = `/admin/${item.key}`;

                return (
                  <Link
                    key={item.key}
                    href={href}
                    onClick={onNavigate}
                    className={`admin-nav-link ${active ? "active" : ""}`}
                  >
                    <span className="nav-icon-wrap">
                      <Icon size={15} />
                    </span>
                    <span className="nav-label">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export function AdminMobileMenu({
  allowedKeys,
  name,
  role,
  logoutSlot,
}: {
  allowedKeys: string[];
  name: string;
  role: string;
  logoutSlot?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <div className="admin-mobile-trigger-wrap">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`admin-mobile-trigger-btn ${open ? "is-open" : ""}`}
          aria-expanded={open}
          aria-label="Abrir menú del estudio"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
          <span>Menú</span>
        </button>
      </div>

      {open && (
        <>
          <div
            className="admin-mobile-backdrop"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="admin-mobile-drawer">
            <div className="admin-mobile-drawer-header">
              <div className="admin-mobile-drawer-brand">
                <Sparkles size={14} className="badge-sparkle" />
                <div>
                  <strong>LEYMAR STUDIO</strong>
                  <span>
                    {name} · {role.replace("_", " ")}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="admin-mobile-close-btn"
                aria-label="Cerrar menú"
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-mobile-quick-pills">
              <Link
                href="/admin/media"
                onClick={() => setOpen(false)}
                className="admin-mobile-quick-pill"
              >
                <Upload size={14} />
                <span>Subir Fotos</span>
              </Link>
              <Link
                href="/admin/music/new"
                onClick={() => setOpen(false)}
                className="admin-mobile-quick-pill"
              >
                <Disc3 size={14} />
                <span>+ Música</span>
              </Link>
              <Link
                href="/admin/videos/new"
                onClick={() => setOpen(false)}
                className="admin-mobile-quick-pill"
              >
                <Video size={14} />
                <span>+ Video</span>
              </Link>
              <Link
                href="/"
                target="_blank"
                onClick={() => setOpen(false)}
                className="admin-mobile-quick-pill is-highlight"
              >
                <ExternalLink size={14} />
                <span>Ver Web</span>
              </Link>
            </div>

            <div className="admin-mobile-drawer-body">
              <SidebarNav
                allowedKeys={allowedKeys}
                onNavigate={() => setOpen(false)}
              />
            </div>

            {logoutSlot && (
              <div className="admin-mobile-drawer-footer">{logoutSlot}</div>
            )}
          </div>
        </>
      )}

      {/* Floating Bottom App-Style Quick Dock on Mobile Admin */}
      <nav
        className="admin-mobile-bottom-dock"
        aria-label="Accesos rápidos móviles"
      >
        <Link
          href="/admin"
          className={`admin-dock-item ${pathname === "/admin" ? "active" : ""}`}
        >
          <LayoutDashboard size={17} />
          <span>Inicio</span>
        </Link>
        <Link
          href="/admin/media"
          className={`admin-dock-item ${
            pathname.startsWith("/admin/media") ? "active" : ""
          }`}
        >
          <FolderOpen size={17} />
          <span>Fotos</span>
        </Link>
        <Link
          href="/admin/music"
          className={`admin-dock-item ${
            pathname.startsWith("/admin/music") ||
            pathname.startsWith("/admin/tracks")
              ? "active"
              : ""
          }`}
        >
          <Disc3 size={17} />
          <span>Música</span>
        </Link>
        <Link
          href="/admin/videos"
          className={`admin-dock-item ${
            pathname.startsWith("/admin/videos") ? "active" : ""
          }`}
        >
          <Video size={17} />
          <span>Videos</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`admin-dock-item ${open ? "active" : ""}`}
        >
          <Menu size={17} />
          <span>Más</span>
        </button>
      </nav>
    </>
  );
}
