"use client";

import Image from "next/image";
import { useState, useEffect, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  Heart,
  Compass,
  Clock,
  Award,
  Crown,
  Music2,
  ChevronDown,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Disc3,
} from "lucide-react";
import { cleanHtml } from "@/lib/utils/sanitize";
import { str, safeUrl } from "@/lib/utils";
import { T } from "./language";

interface ChapterMeta {
  tag: string;
  accent: string;
  quote: string;
  photo: string;
  photoCaption: string;
  icon: "crown" | "sparkles" | "heart" | "compass" | "clock" | "award" | "music";
  highlights: { title: string; desc: string }[];
}

const BIO_CHAPTER_META: Record<string, ChapterMeta> = {
  "biography-identity": {
    tag: "TRACK 01 · IDENTIDAD & ORIGEN",
    accent: "#fe2cfe",
    quote: "“Ley” es orden y justicia; “Mar” es profundidad, movimiento, libertad y vida.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
    photoCaption: "Leydi Marcela Satizabal Campo",
    icon: "crown",
    highlights: [
      { title: "“LEY”", desc: "Orden, justicia, equidad y bien común" },
      { title: "“MAR”", desc: "Profundidad, amplitud, libertad y vida" },
    ],
  },
  "biography-essence": {
    tag: "TRACK 02 · ESENCIA & ESCENARIO",
    accent: "#a855f7",
    quote: "La música y la alegría son mi forma de conectar, transmitir emociones y hacer sonreír.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.13%20PM.jpeg",
    photoCaption: "Cantante · Bailarina · DJ",
    icon: "sparkles",
    highlights: [
      { title: "FE & VIDA", desc: "Cristiana, optimista, perseverante y auténtica" },
      { title: "EN ESCENA", desc: "Cantar, bailar, ser DJ y crear momentos únicos" },
    ],
  },
  "biography-faith": {
    tag: "TRACK 03 · HISTORIA & FE",
    accent: "#f43f5e",
    quote: "He decidido entregar todo mi dolor a Dios; Él me brinda dirección y discernimiento.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.11%20PM.jpeg",
    photoCaption: "Resiliencia, Familia & Gratitud",
    icon: "heart",
    highlights: [
      { title: "RESILIENCIA", desc: "Sanar cada etapa difícil de la mano de Dios" },
      { title: "GRATITUD", desc: "Pastores, padres, hermanos, sobrinos y amigos" },
    ],
  },
  "biography-service": {
    tag: "TRACK 04 · EMPRENDER & SERVIR",
    accent: "#f59e0b",
    quote: "Aunque me hayan hecho daño, elijo perdonar. De los errores se aprende.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.08%20PM.jpeg",
    photoCaption: "Vocación Social & Liderazgo",
    icon: "compass",
    highlights: [
      { title: "VOCACIÓN", desc: "Derechos humanos, niñez, mayores y naturaleza" },
      { title: "INTEGRIDAD", desc: "Servir con excelencia, perdonar y reparar" },
    ],
  },
  "biography-wellbeing": {
    tag: "TRACK 05 · FILOSOFÍA DE VIDA",
    accent: "#06b6d4",
    quote: "“Tómate tu tiempo”: respirar, conversar y vivir el aquí y el ahora.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.12%20PM.jpeg",
    photoCaption: "Equilibrio & Bienestar Integral",
    icon: "clock",
    highlights: [
      { title: "5 DIMENSIONES", desc: "Espiritual, mental, emocional, física y social" },
      { title: "PAUSA ACTIVA", desc: "Reconectar con la naturaleza y las personas" },
    ],
  },
  "biography-saty": {
    tag: "TRACK 06 · VISIÓN EMPRESARIAL",
    accent: "#ec4899",
    quote: "Unir el significado de la justicia y la inmensidad del mar con un corazón dispuesto a servir.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.14%20PM.jpeg",
    photoCaption: "SATY PRODUCTIONS LLC · Texas, USA",
    icon: "award",
    highlights: [
      { title: "ORIGEN “SATY”", desc: "Apodo cariñoso de infancia por Satizabal" },
      { title: "SELLO OFICIAL", desc: "SATY PRODUCTIONS LLC registrada en Texas, EE. UU." },
    ],
  },
};

const DEFAULT_CHAPTERS: AccordionChapterItem[] = [
  {
    id: "biography-identity",
    title: "Soy Ley Mar",
    bodyHtml:
      "<p>Mi nombre es Leydi Marcela Satizabal Campo y mi nombre artístico es Ley Mar. “Ley” representa el orden y la justicia, un valor ético y moral que consiste en dar a cada persona lo que le corresponde o pertenece, buscando la equidad, la imparcialidad y el bien común. “Mar” representa esa gran masa de agua salada que cubre la mayor parte de la superficie de la Tierra: un símbolo de profundidad, amplitud, movimiento, libertad y vida.</p>",
  },
  {
    id: "biography-essence",
    title: "Mi esencia",
    bodyHtml:
      "<p>Soy una mujer de fe, cristiana, emprendedora, optimista, perseverante y luchadora. Soy una mujer natural y auténtica, con virtudes, errores y sueños. Me considero clásica y bonita; disfruto cuidarme, sentirme bien conmigo misma y expresar mi feminidad.</p><p>Me gusta cantar, bailar y ser feliz. También disfruto ser DJ, compartir la música y ver sonreír a las personas. Para mí, la música y la alegría son formas de conectar con los demás, transmitir emociones y crear momentos especiales.</p>",
  },
  {
    id: "biography-faith",
    title: "Mi historia y mi fe",
    bodyHtml:
      "<p>A lo largo de mi vida he vivido momentos difíciles y experiencias dolorosas en distintas etapas: en mi niñez, adolescencia y vida adulta. Sin embargo, he decidido entregar todo ese dolor a Dios, confiando en Su amor y en Su propósito para mi vida.</p><p>Doy gracias a Dios y a la vida por mi iglesia, mis pastores, mis padres, mis hermanos, mis sobrinos, mis familiares, mis amigos y todas las personas que he conocido a lo largo de mi camino.</p>",
  },
  {
    id: "biography-service",
    title: "Crear, emprender y servir",
    bodyHtml:
      "<p>Me apasiona crear, innovar, emprender y trabajar en equipo. Me gusta ayudar, servir y aportar positivamente a la vida de otros. Defiendo los derechos humanos y siento un profundo respeto y sensibilidad por los niños, los adultos mayores, la naturaleza y los animales.</p><p>Creo firmemente en el valor del perdón. Aunque me hayan hecho daño, elijo perdonar, porque entiendo que todos somos seres humanos y podemos equivocarnos.</p>",
  },
  {
    id: "biography-wellbeing",
    title: "Tómate tu tiempo",
    bodyHtml:
      "<p>Para mí es fundamental recordar la importancia del equilibrio y del bienestar integral del ser humano en sus cinco dimensiones: espiritual, mental, emocional, física y social.</p><p> De ahí nace el mensaje de “Tómate tu tiempo”: una invitación a detenernos, respirar, compartir, conversar, disfrutar de la naturaleza, cuidar nuestra salud y vivir el aquí y el ahora.</p>",
  },
  {
    id: "biography-saty",
    title: "De Saty a SATY PRODUCTIONS",
    bodyHtml:
      "<p>Desde niña, mi familia y mis amigos me llamaban con cariño “Saty”, una forma cercana y especial derivada de mi primer apellido, Satizabal.</p><p>Con el tiempo, ese nombre lleno de identidad, historia y afecto dio origen a mi empresa: SATY PRODUCTIONS LLC, creada en Texas, Estados Unidos. Mi propósito es seguir construyendo mis sueños con fe, disciplina, amor y excelencia.</p>",
  },
];

function ChapterIcon({ name }: { name: ChapterMeta["icon"] }) {
  switch (name) {
    case "crown":
      return <Crown size={15} />;
    case "sparkles":
      return <Sparkles size={15} />;
    case "heart":
      return <Heart size={15} />;
    case "compass":
      return <Compass size={15} />;
    case "clock":
      return <Clock size={15} />;
    case "award":
      return <Award size={15} />;
    default:
      return <Music2 size={15} />;
  }
}

export interface AccordionChapterItem {
  id: string;
  title: string;
  subtitle?: string;
  bodyHtml?: string;
  image?: string;
  imageAlt?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

/**
 * Split HTML into first paragraph (always visible) and remaining paragraphs (expandable on demand).
 */
function splitParagraphs(html: string): { lead: string; rest: string; extraCount: number } {
  const cleaned = cleanHtml(str(html)).trim();
  if (!cleaned) return { lead: "", rest: "", extraCount: 0 };
  const matches = cleaned.match(/<p[\s\S]*?<\/p>/gi);
  if (!matches || matches.length <= 1) {
    return { lead: cleaned, rest: "", extraCount: 0 };
  }
  return {
    lead: matches[0],
    rest: matches.slice(1).join(""),
    extraCount: matches.length - 1,
  };
}

/**
 * Interactive Vinyl Story Stage ("Lado A · La Historia en 6 Tracks")
 * Combines an Instagram-Story progress bar, a collector's vinyl sleeve stage,
 * interactive key-meaning bento cards, swipe navigation, and an on-demand expandable drawer.
 */
export function BiographyAccordionDeck({
  items,
  pageHeading = false,
  actionSlot,
}: {
  items: AccordionChapterItem[];
  pageHeading?: boolean;
  actionSlot?: React.ReactNode;
}) {
  const chapters = items.length >= 2 ? items : DEFAULT_CHAPTERS;
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [expandedRest, setExpandedRest] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);

  const safeIdx = ((activeIdx % chapters.length) + chapters.length) % chapters.length;
  const current = chapters[safeIdx];
  const meta = BIO_CHAPTER_META[current.id] || BIO_CHAPTER_META["biography-identity"];
  const photo = safeUrl(current.image) || meta.photo;
  const { lead, rest, extraCount } = splitParagraphs(current.bodyHtml || "");

  const goTo = (nextIndex: number) => {
    const normalized = ((nextIndex % chapters.length) + chapters.length) % chapters.length;
    setDirection(normalized > safeIdx ? 1 : -1);
    setActiveIdx(normalized);
    setExpandedRest(false);
  };

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIdx((prev) => (prev + 1) % chapters.length);
      setExpandedRest(false);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [autoPlay, chapters.length]);

  const stageStyle = {
    "--track-accent": meta.accent,
  } as CSSProperties;

  return (
    <div className="story-stage-shell" style={stageStyle}>
      {/* Ambient dynamic glow behind the stage */}
      <div className="story-stage-aura" aria-hidden="true" />

      {/* 1. Instagram-Story Style Segmented Progress Bar + Header */}
      <div className="story-stage-top">
        <div className="story-segments-bar" role="tablist" aria-label="Progreso de capítulos">
          {chapters.map((ch, idx) => {
            const isCurrent = idx === safeIdx;
            const isPast = idx < safeIdx;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Capítulo ${idx + 1}: ${ch.title}`}
                onClick={() => goTo(idx)}
                className={`story-segment ${isCurrent ? "is-current" : ""} ${
                  isPast ? "is-past" : ""
                }`}
              >
                <span className="story-segment-fill" />
              </button>
            );
          })}
        </div>

        {/* Scrollable Track Selector Pills */}
        <div className="story-tracks-strip">
          <div className="story-tracks-scroll">
            {chapters.map((ch, idx) => {
              const isCurrent = idx === safeIdx;
              const chMeta = BIO_CHAPTER_META[ch.id];
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  className={`story-track-pill ${isCurrent ? "is-active" : ""}`}
                >
                  <span className="track-pill-num">0{idx + 1}</span>
                  <span className="track-pill-icon">
                    <ChapterIcon name={chMeta?.icon || "music"} />
                  </span>
                  <span className="track-pill-title">{ch.title}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            className={`story-autoplay-btn ${autoPlay ? "is-playing" : ""}`}
            aria-label={autoPlay ? "Pausar historia" : "Reproducir historia"}
          >
            {autoPlay ? <Pause size={13} /> : <Play size={13} />}
            <span>{autoPlay ? <T text="En curso" /> : <T text="Auto-Play" />}</span>
          </button>
        </div>
      </div>

      {/* 2. Main Interactive Vinyl & Story Stage (Swipeable on Phone!) */}
      <div className="story-stage-viewport">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            initial={{
              opacity: 0,
              x: direction >= 0 ? 38 : -38,
              scale: 0.98,
              filter: "blur(6px)",
            }}
            animate={{
              opacity: 1,
              x: 0,
              scale: 1,
              filter: "blur(0px)",
            }}
            exit={{
              opacity: 0,
              x: direction >= 0 ? -38 : 38,
              scale: 0.98,
              filter: "blur(6px)",
            }}
            transition={{
              duration: 0.44,
              ease: [0.22, 1, 0.36, 1],
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.x < -55) goTo(safeIdx + 1);
              else if (info.offset.x > 55) goTo(safeIdx - 1);
            }}
            className="story-stage-grid"
          >
            {/* Left / Top: Collector's Album Sleeve + Spinning Vinyl */}
            <div className="story-visual-col">
              <div className="story-sleeve-assembly">
                {/* Spinning Vinyl Record peeking out from behind the sleeve */}
                <div className="story-vinyl-disc" aria-hidden="true">
                  <div className="story-vinyl-grooves" />
                  <div className="story-vinyl-label">
                    <span>LEYMAR</span>
                    <i className="story-vinyl-hole" />
                  </div>
                </div>

                {/* Portrait Sleeve Card */}
                <div className="story-sleeve-card">
                  <Image
                    src={photo}
                    alt={current.imageAlt || current.title}
                    fill
                    unoptimized
                    sizes="(max-width: 860px) 88vw, 340px"
                    className="story-sleeve-img"
                  />
                  <div className="story-sleeve-shade" />

                  <div className="story-sleeve-top-row">
                    <span className="story-sleeve-badge">
                      <Disc3 size={13} className="spin-slow" />
                      <span>
                        0{safeIdx + 1} / 0{chapters.length}
                      </span>
                    </span>
                    <span className="story-live-eq" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>

                  <div className="story-sleeve-quote-box">
                    <p>“{meta.quote.replace(/^[“"]|[”"]$/g, "")}”</p>
                    <span>{meta.photoCaption}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right / Bottom: Interactive Narrative + Highlights + Expandable Drawer */}
            <div className="story-narrative-col">
              <div className="story-kicker-row">
                <span className="story-track-kicker">
                  <ChapterIcon name={meta.icon} />
                  <span>{current.subtitle || meta.tag}</span>
                </span>
              </div>

              {pageHeading && safeIdx === 0 ? (
                <h1 className="story-stage-title">{current.title}</h1>
              ) : (
                <h2 className="story-stage-title">{current.title}</h2>
              )}

              {/* Interactive Bento Meaning Cards (e.g. LEY + MAR) */}
              {meta.highlights && meta.highlights.length > 0 && (
                <div className="story-highlights-row">
                  {meta.highlights.map((hl) => (
                    <div key={hl.title} className="story-highlight-card">
                      <span className="hl-card-title">{hl.title}</span>
                      <span className="hl-card-desc">{hl.desc}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Lead Paragraph (Always visible, crisp & concise) */}
              {lead && (
                <div
                  className="rich-text story-lead-body"
                  dangerouslySetInnerHTML={{ __html: lead }}
                />
              )}

              {/* On-Demand Expandable Drawer ("Desplegable") for additional paragraphs */}
              {extraCount > 0 && (
                <div className="story-drawer-block">
                  <AnimatePresence initial={false}>
                    {expandedRest && (
                      <motion.div
                        key="extra-paragraphs"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
                          opacity: { duration: 0.25 },
                        }}
                        className="story-drawer-overflow"
                      >
                        <div
                          className="rich-text story-extra-body"
                          dangerouslySetInnerHTML={{ __html: rest }}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    aria-expanded={expandedRest}
                    onClick={() => setExpandedRest((v) => !v)}
                    className={`story-expand-btn ${expandedRest ? "is-open" : ""}`}
                  >
                    <span>
                      {expandedRest ? (
                        <T text="Plegar lectura" />
                      ) : (
                        <T text="Desplegar historia completa" />
                      )}
                    </span>
                    <ChevronDown
                      size={15}
                      className={`expand-chevron ${expandedRest ? "rotated" : ""}`}
                    />
                  </button>
                </div>
              )}

              {/* Music-Player Style Bottom Control Deck */}
              <div className="story-player-controls">
                <button
                  type="button"
                  onClick={() => goTo(safeIdx - 1)}
                  className="story-ctrl-btn is-prev"
                  aria-label="Capítulo anterior"
                >
                  <SkipBack size={15} />
                  <span>
                    <T text="Anterior" />
                  </span>
                </button>

                <div className="story-Swipe-hint">
                  <span>
                    TRACK 0{safeIdx + 1} · DESLIZA O TOCA
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => goTo(safeIdx + 1)}
                  className="story-ctrl-btn is-next"
                >
                  <span>
                    {chapters[(safeIdx + 1) % chapters.length]?.title || "Siguiente"}
                  </span>
                  <SkipForward size={15} />
                </button>
              </div>

              {actionSlot && <div className="story-stage-cta">{actionSlot}</div>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Used when a single rich_text block is rendered (e.g. on Homepage "/").
 * If it is the artist biography ("biography-identity"), renders the full interactive
 * 6-Track Story Stage so the Homepage itself feels like an interactive music story!
 */
export function EditorialStorySection({
  blockId,
  index,
  pageHeading,
  title,
  subtitle,
  bodyHtml,
  image,
  imageAlt,
  actionSlot,
}: {
  blockId: string;
  index: number;
  pageHeading?: boolean;
  title?: string;
  subtitle?: string;
  bodyHtml?: string;
  image?: string;
  imageAlt?: string;
  actionSlot?: React.ReactNode;
}) {
  if (blockId.startsWith("biography-")) {
    const merged = DEFAULT_CHAPTERS.map((ch, idx) =>
      idx === 0
        ? {
            ...ch,
            title: title || ch.title,
            subtitle: subtitle || ch.subtitle,
            bodyHtml: bodyHtml || ch.bodyHtml,
            image: image || ch.image,
            imageAlt: imageAlt || ch.imageAlt,
          }
        : ch,
    );
    return (
      <BiographyAccordionDeck
        items={merged}
        pageHeading={pageHeading && index === 0}
        actionSlot={actionSlot}
      />
    );
  }

  return (
    <BiographyAccordionDeck
      items={[
        {
          id: blockId,
          title: title || "Ley Mar",
          subtitle,
          bodyHtml,
          image,
          imageAlt,
        },
      ]}
      pageHeading={pageHeading && index === 0}
      actionSlot={actionSlot}
    />
  );
}
