"use client";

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
  MessageSquareQuote,
  Mail,
  Send,
  Menu,
  Palette,
  Share2,
  Search,
  Users,
  Settings,
  Sparkles,
} from "lucide-react";

type NavItem = {
  key: string;
  label: string;
};

type Group = {
  title: string;
  items: {
    key: string;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    badge?: string;
  }[];
};

const GROUPS: Group[] = [
  {
    title: "General",
    items: [
      { key: "", label: "Dashboard", icon: LayoutDashboard },
      { key: "home", label: "Portada / Inicio", icon: Home },
    ],
  },
  {
    title: "Música & Medios",
    items: [
      { key: "music", label: "Lanzamientos", icon: Disc3, badge: "Discografía" },
      { key: "tracks", label: "Canciones", icon: Music },
      { key: "videos", label: "Videos", icon: Video },
      { key: "events", label: "Conciertos", icon: Calendar },
      { key: "galleries", label: "Galerías", icon: Images },
      { key: "media", label: "Archivos & Fotos", icon: FolderOpen },
    ],
  },
  {
    title: "Contenido & Audiencia",
    items: [
      { key: "pages", label: "Páginas", icon: FileText },
      { key: "press", label: "Prensa", icon: Newspaper },
      { key: "testimonials", label: "Testimonios", icon: MessageSquareQuote },
      { key: "messages", label: "Mensajes", icon: Mail },
      { key: "newsletter", label: "Newsletter", icon: Send },
    ],
  },
  {
    title: "Diseño & Ajustes",
    items: [
      { key: "appearance", label: "Apariencia", icon: Palette, badge: "Color/Hero" },
      { key: "navigation", label: "Menús", icon: Menu },
      { key: "social", label: "Redes sociales", icon: Share2 },
      { key: "seo", label: "SEO", icon: Search },
      { key: "users", label: "Usuarios", icon: Users },
      { key: "settings", label: "Configuración", icon: Settings },
    ],
  },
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

  return (
    <nav className="admin-nav-grouped" aria-label="Navegación del Administrador">
      {GROUPS.map((group) => {
        const visibleItems = group.items.filter((item) => allowedSet.has(item.key));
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
    </nav>
  );
}
