import {
  biographySections,
  biographyIntro,
  biographyQuote,
  biographySeo,
} from "./biography";
import type { Block, PageData, RecordData, Theme } from "@/types/cms";
import { homeBlockNames } from "@/lib/blocks";
export const defaultTheme: Theme = {
  display_mode: "dark",
  sidebar_image: "/brand/leymar-portrait.png",
  sidebar_image_alt: "Retrato de Leymar",
  sidebar_badge: "Salsa · Colombia",
  sidebar_eyebrow: "LA MÚSICA SE SIENTE",
  sidebar_description: "Salsa, pop y ritmos colombianos.",
  sidebar_cta_label: "Hablemos",
  sidebar_cta_url: "/contacto",
  sidebar_secondary_label: "Mi música",
  sidebar_secondary_url: "/musica",
  primary: "#282829",
  secondary: "#FE2CFE",
  background: "#101012",
  light: "#FFFFFF",
  accent: "#F5A1FF",
  heading_font: "Apfel Grotezk",
  body_font: "Inter",
  base_size: 16,
  radius: 4,
  spacing: 96,
  logo: "/brand/leymar-logo.png",
  alternate_logo: "/brand/leymar-logo.png",
  favicon: "/favicon.svg",
  animations: true,
  smooth_scroll: true,
  cursor: false,
  loader: false,
  header_sticky: true,
  footer_text: "LEYMAR · Todos los derechos reservados.",
  button_style: "solid",
  hero_video: "",
  hero_mobile_video: "",
  hero_poster: "",
  hero_overlay: 0.45,
  background_style: "gradient",
};
export const publicNav = [
  { label: "Inicio", url: "/" },
  { label: "Leymar", url: "/leymar" },
  { label: "Música", url: "/musica" },
  { label: "Videos", url: "/videos" },
  { label: "Conciertos", url: "/conciertos" },
  { label: "Galería", url: "/galeria" },
  { label: "Prensa", url: "/prensa" },
  { label: "Contacto", url: "/contacto" },
];
export function block(
  type: string,
  content: Record<string, string>,
  id: string,
): Block {
  return {
    id,
    type,
    enabled: true,
    content: {
      ...content,
      ...(homeBlockNames[id] ? { admin_label: homeBlockNames[id] } : {}),
    },
    styles: { alignment: "left", padding: 96 },
  };
}
const hero = block(
  "hero_video",
  {
    title: "LEYMAR",
    subtitle: "LA PSICÓLOGA DE LA SALSA",
    eyebrow: "CANTANTE · COMPOSITORA",
    cta_label: "ESCUCHAR AHORA",
    cta_url: "/musica",
    secondary_label: "CONOCE A LEYMAR",
    secondary_url: "/leymar",
    video: "",
    image: "",
    background_type: "gradient",
  },
  "hero",
);
hero.styles = {
  alignment: "center",
  padding: 0,
  overlay: 0.45,
  height: "100svh",
};
export const homeSections: Block[] = [
  hero,
  block(
    "rich_text",
    {
      title: "Una nueva experiencia está tomando forma.",
      body: "<p>Contenido de demostración editable. Este espacio está preparado para los próximos anuncios oficiales de Leymar.</p>",
    },
    "announcement",
  ),
  block(
    "music_release",
    { title: "Now playing", subtitle: "El próximo capítulo musical." },
    "latest",
  ),
  block(
    "image_text",
    {
      ...biographyIntro,
    },
    "intro",
  ),
  block("marquee", { title: "SALSA · SENTIMIENTO · LEYMAR · " }, "marquee"),
  block(
    "music_grid",
    { title: "La música se siente.", subtitle: "Discografía" },
    "music",
  ),
  block(
    "video",
    {
      title: "En primera fila.",
      subtitle: "Videos",
      body: "Contenido de demostración editable. Añade un video oficial desde el CMS.",
    },
    "video",
  ),
  block(
    "events",
    { title: "Nos vemos en vivo.", subtitle: "Conciertos" },
    "events",
  ),
  block(
    "quote",
    {
      ...biographyQuote,
    },
    "manifesto",
  ),
  block(
    "masonry_gallery",
    { title: "Leymar stories", subtitle: "Galería" },
    "gallery",
  ),
  block(
    "press_grid",
    { title: "En sus palabras.", subtitle: "Prensa" },
    "press",
  ),
  block("social_links", { title: "El ritmo sigue aquí." }, "social"),
  block(
    "newsletter",
    {
      title: "Que la música nos encuentre.",
      subtitle: "Recibe novedades oficiales cuando estén disponibles.",
    },
    "newsletter",
  ),
  block(
    "cta",
    {
      title: "Hablemos.",
      subtitle: "Contacto y propuestas profesionales.",
      cta_label: "CONTACTAR",
      cta_url: "/contacto",
    },
    "contact",
  ),
];
export const demoPages: PageData[] = publicNav.map((item, index) => ({
  id: `10000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
  title: item.label,
  slug: item.url === "/" ? "inicio" : item.url.slice(1),
  status: "published",
  is_demo: index !== 1,
  seo_title: `${item.label} · LEYMAR`,
  seo_description: "LEYMAR · La psicóloga de la salsa.",
  ...(index === 1
    ? { ...biographySeo, title: "Ley Mar", title_en: "Ley Mar" }
    : {}),
  sections:
    index === 0
      ? homeSections
      : index === 1
        ? biographySections
        : index === 7
          ? [
              block(
                "contact",
                {
                  title: "Conectemos.",
                  subtitle: "Contrataciones, prensa y propuestas.",
                },
                "contact-form",
              ),
            ]
          : [
              block(
                (
                  {
                    musica: "music_grid",
                    videos: "video",
                    conciertos: "events",
                    galeria: "gallery",
                    prensa: "press_grid",
                  } as Record<string, string>
                )[item.url.slice(1)],
                {
                  title: item.label,
                  subtitle: "LEYMAR",
                  ...(item.url === "/videos" ? { collection: "true" } : {}),
                },
                item.url.slice(1),
              ),
            ],
}));
export const demoData: Record<string, RecordData[]> = {
  pages: demoPages,
  releases: [
    {
      id: "20000000-0000-4000-8000-000000000001",
      title: "Corazón en Clave (A la Luz de las Velas)",
      slug: "corazon-en-clave",
      release_type: "single",
      cover_url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
      description:
        "<p>Una salsa romántica e íntima donde el piano montuno y la clave acompañan una historia de fe y amor verdadero.</p>",
      is_demo: false,
      status: "published",
      featured: true,
      position: 1,
      tracks: [
        {
          id: "21000000-0000-4000-8000-000000000001",
          title: "Corazón en Clave (A la Luz de las Velas)",
          track_number: 1,
          duration: "0:24",
          audio_preview_url: "/audio/leymar-corazon-en-clave.wav",
        },
      ],
    },
    {
      id: "20000000-0000-4000-8000-000000000002",
      title: "Tómate Tu Tiempo (Brisa del Mar)",
      slug: "tomate-tu-tiempo",
      release_type: "single",
      cover_url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.13%20PM.jpeg",
      description:
        "<p>Fusión vibrante de salsa colombiana y pop tropical que invita a respirar, vivir el presente y celebrar la vida.</p>",
      is_demo: false,
      status: "published",
      featured: false,
      position: 2,
      tracks: [
        {
          id: "21000000-0000-4000-8000-000000000002",
          title: "Tómate Tu Tiempo (Brisa del Mar)",
          track_number: 1,
          duration: "0:24",
          audio_preview_url: "/audio/leymar-tomate-tu-tiempo.wav",
        },
      ],
    },
  ],
  videos: [
    {
      id: "30000000-0000-4000-8000-000000000001",
      title: "Tu próximo video",
      slug: "video-demo",
      description:
        "Contenido de demostración editable. Añade el video oficial.",
      is_demo: true,
      status: "published",
    },
  ],
  events: [],
  galleries: [
    {
      id: "40000000-0000-4000-8000-000000000001",
      title: "Historias en imágenes",
      slug: "galeria-demo",
      description:
        "<p>Galería de demostración editable. Añade fotografías oficiales desde Media.</p>",
      is_demo: true,
      status: "published",
      items: [],
    },
  ],
  press_items: [],
  testimonials: [],
  social_links: [],
  navigation_items: publicNav.map((n, i) => ({
    ...n,
    id: `nav-${i}`,
    position: i,
    enabled: true,
    location: "header",
  })),
  theme_settings: [
    {
      id: "50000000-0000-4000-8000-000000000001",
      name: "LEYMAR",
      tokens: defaultTheme,
      is_active: true,
    },
  ],
  site_settings: [
    {
      key: "general",
      value: {
        name: "LEYMAR",
        tagline: "LA PSICÓLOGA DE LA SALSA",
        footer_text: defaultTheme.footer_text,
        contact_success: "Gracias. Tu mensaje ha sido recibido.",
        newsletter_success: "Gracias. Hemos registrado tu solicitud.",
        empty_events: "Las próximas fechas se anunciarán aquí.",
        empty_press: "Las próximas publicaciones aparecerán aquí.",
        empty_music: "Los próximos lanzamientos aparecerán aquí.",
        empty_gallery: "Las próximas imágenes aparecerán aquí.",
        demo_notice: "Versión de demostración · contenido editable",
        show_demo_notice: true,
      },
      is_public: true,
    },
  ],
  redirects: [],
};
