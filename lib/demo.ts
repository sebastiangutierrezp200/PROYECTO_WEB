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
      title: "Vibra & Chocolate: Sesión Off The Wall con Leymar",
      slug: "vibra-y-chocolate-sesion-off-the-wall",
      description:
        "<p>Momento íntimo y divertido en el estudio: Leymar disfrutando un toque dulce de chocolate artesanal mientras baila al ritmo de los grandes vinilos clásicos de su colección personal.</p>",
      platform: "file",
      video_url: "/videos/WhatsApp%20Video%202026-11-05%20at%2012.05.05%20PM.mp4",
      thumbnail_url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.54%20PM.jpeg",
      featured: true,
      is_demo: false,
      status: "published",
    },
    {
      id: "30000000-0000-4000-8000-000000000002",
      title: "Puro Ritmo & Cariño: Bailando con Snoopy",
      slug: "puro-ritmo-y-carino-bailando-con-snoopy",
      description:
        "<p>La alegría y el sabor de la salsa no se detienen: Leymar compartiendo un instante espontáneo y lleno de ritmo junto a su inseparable compañero Snoopy con su gorra de 'Support Musicians'.</p>",
      platform: "file",
      video_url: "/videos/WhatsApp%20Video%202026-11-05%20at%2012.05.08%20PM.mp4",
      thumbnail_url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.53%20PM.jpeg",
      featured: true,
      is_demo: false,
      status: "published",
    },
  ],
  events: [],
  galleries: [
    {
      id: "40000000-0000-4000-8000-000000000001",
      title: "Momentos, Conciertos & Sesiones en Estudio",
      slug: "galeria-demo",
      description:
        "<p>Colección fotográfica oficial de Leymar: conciertos íntimos a la luz de las velas, homenajes al vinilo, sesiones de grabación y grandes hitos personales y profesionales.</p>",
      cover_url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
      is_demo: false,
      status: "published",
      items: [
        {
          id: "41000000-0000-4000-8000-000000000001",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
          caption: "Concierto a la Luz de las Velas: Romance & Clásicos",
          alt_text: "Leymar en vestido de gala interpretando salsa romántica rodeada de cientos de velas cálidas",
          position: 1,
        },
        {
          id: "41000000-0000-4000-8000-000000000002",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.09%20PM.jpeg",
          caption: "Celebración de Ciudadanía: Nuevos Horizontes",
          alt_text: "Leymar celebrando con su certificado de ciudadanía en la ceremonia oficial de USCIS",
          position: 2,
        },
        {
          id: "41000000-0000-4000-8000-000000000003",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.10%20PM.jpeg",
          caption: "Orgullo & Determinación: Ciudadana del Mundo",
          alt_text: "Leymar posando feliz con las banderas y documentos conmemorativos",
          position: 3,
        },
        {
          id: "41000000-0000-4000-8000-000000000004",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.11%20PM.jpeg",
          caption: "Gratitud & Sonrisas: Un Sueño Realizado",
          alt_text: "Leymar sonriendo radiante con su carpeta oficial de naturalización",
          position: 4,
        },
        {
          id: "41000000-0000-4000-8000-000000000005",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.14%20PM.jpeg",
          caption: "Graduación & Reconocimiento en Sound Dojo Studio",
          alt_text: "Marcela Satizabal (Leymar) recibiendo su certificación de excelencia musical en Sound Dojo Studio",
          position: 5,
        },
        {
          id: "41000000-0000-4000-8000-000000000006",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.52%20PM.jpeg",
          caption: "Sesión Vinilo: Apoyando a los Músicos",
          alt_text: "Leymar con gorra 'Support Musicians' y el legendario vinilo Thriller de Michael Jackson junto a Snoopy",
          position: 6,
        },
        {
          id: "41000000-0000-4000-8000-000000000007",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.53%20PM.jpeg",
          caption: "Clásicos Eternos: Homenaje a Michael Jackson",
          alt_text: "Leymar sosteniendo los álbumes en vinilo Off The Wall y Thriller 40",
          position: 7,
        },
        {
          id: "41000000-0000-4000-8000-000000000008",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.54%20PM.jpeg",
          caption: "Vibra Creativa: Snoopy & Joyas del Pop",
          alt_text: "Leymar en sesión relajada en casa compartiendo su colección de vinilos",
          position: 8,
        },
        {
          id: "41000000-0000-4000-8000-000000000009",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.56%20PM.jpeg",
          caption: "Pasión Melómana: La Magia del Sonido Análogo",
          alt_text: "Detalle de Leymar con la portada conmemorativa Thriller 40 y Snoopy",
          position: 9,
        },
        {
          id: "41000000-0000-4000-8000-000000000010",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.12%20PM.jpeg",
          caption: "Mirada al Horizonte: Naturaleza & Salsa",
          alt_text: "Leymar al aire libre sosteniendo una cámara fotográfica con palmeras de fondo",
          position: 10,
        },
        {
          id: "41000000-0000-4000-8000-000000000011",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.13%20PM.jpeg",
          caption: "Noche de Gala & Inspiración Bohemia",
          alt_text: "Retrato nocturno de Leymar sonriente en camino al concierto",
          position: 11,
        },
        {
          id: "41000000-0000-4000-8000-000000000012",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.08%20PM.jpeg",
          caption: "Energía Diaria & Autenticidad",
          alt_text: "Leymar con gorra The Home Depot sonriendo en jornada cotidiana",
          position: 12,
        },
        {
          id: "41000000-0000-4000-8000-000000000013",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.42%20PM.jpeg",
          caption: "Set Acústico: Maracas, Orquídeas & Vela",
          alt_text: "Composición artística con consola Pioneer DJ, orquídeas amarillas, vela encendida y maracas artesanales",
          position: 13,
        },
        {
          id: "41000000-0000-4000-8000-000000000014",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.44%20PM.jpeg",
          caption: "Consola Pioneer & Flores: El Altar Musical",
          alt_text: "Vista cenital de la controladora Pioneer DJ iluminada junto a orquídeas y micrófono profesional",
          position: 14,
        },
        {
          id: "41000000-0000-4000-8000-000000000015",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.45%20PM.jpeg",
          caption: "Choose Happy: Filosofía de Vida & Música",
          alt_text: "Cuadro 'Choose Happy' junto al micrófono rosado de estudio y la consola DJ",
          position: 15,
        },
        {
          id: "41000000-0000-4000-8000-000000000016",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.45%20PM%20(1).jpeg",
          caption: "Luces de Neón & Mezcla En Vivo",
          alt_text: "Detalle de los pads retroiluminados y knobs de la consola Pioneer DJ XDJ-RX3",
          position: 16,
        },
        {
          id: "41000000-0000-4000-8000-000000000017",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.46%20PM.jpeg",
          caption: "Ritmo en las Venas: Clave & Percusión",
          alt_text: "Primer plano de maracas en madera grabada reposando sobre el jog wheel de la consola",
          position: 17,
        },
        {
          id: "41000000-0000-4000-8000-000000000018",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.47%20PM.jpeg",
          caption: "Estudio Íntimo: Iluminación Cálida",
          alt_text: "Vela encendida proyectando sombras suaves sobre la cabina de sonido",
          position: 18,
        },
        {
          id: "41000000-0000-4000-8000-000000000019",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.48%20PM.jpeg",
          caption: "Monocromático de Ensayo: Enfoque & Precisión",
          alt_text: "Fotografía en blanco y negro de la consola Pioneer DJ y orquídeas en alto contraste",
          position: 19,
        },
        {
          id: "41000000-0000-4000-8000-000000000020",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.49%20PM.jpeg",
          caption: "Micrófono & Melodía: Voz en Primer Plano",
          alt_text: "Micrófono dinámico profesional en acabado oro rosa sobre la mesa de mezcla",
          position: 20,
        },
        {
          id: "41000000-0000-4000-8000-000000000021",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.50%20PM.jpeg",
          caption: "Clásicos en Blanco y Negro: Contraste Puro",
          alt_text: "Detalle artístico B&W de los faders y ecualizadores de la mezcladora de sonido",
          position: 21,
        },
        {
          id: "41000000-0000-4000-8000-000000000022",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.51%20PM.jpeg",
          caption: "Paz, Aroma & Sonido: Orquídea Tropical",
          alt_text: "Orquídea fresca iluminando el rincón de trabajo sonoro de Leymar",
          position: 22,
        },
        {
          id: "41000000-0000-4000-8000-000000000023",
          url: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.51%20PM%20(1).jpeg",
          caption: "Texturas Análogas & Sentimiento Percusivo",
          alt_text: "Encuadre lateral en blanco y negro de las maracas y la consola de DJ",
          position: 23,
        },
      ],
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
