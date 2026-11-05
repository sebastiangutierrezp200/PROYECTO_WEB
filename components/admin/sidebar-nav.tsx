"use client";

import { useState } from "react";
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
  Palette,
  Share2,
  Search,
  Users,
  Settings,
  ChevronDown,
  Sliders,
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

export function SidebarNav({ allowedKeys }: { allowedKeys: string[] }) {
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
