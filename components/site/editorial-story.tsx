"use client";

import Image from "next/image";
import { useState, useEffect, useRef, type CSSProperties } from "react";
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
import { normalizeLeymarCase } from "@/lib/utils/brand";
import { T } from "./language";
import { LeymarPhrase } from "./leymar-wordmark";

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
    title: "Soy LEYMAR",
    bodyHtml:
      "<p>Mi nombre es Leydi Marcela Satizabal Campo y mi nombre artístico es LEYMAR. “Ley” representa el orden y la justicia, un valor ético y moral que consiste en dar a cada persona lo que le corresponde o pertenece, buscando la equidad, la imparcialidad y el bien común. “Mar” representa esa gran masa de agua salada que cubre la mayor parte de la superficie de la Tierra: un símbolo de profundidad, amplitud, movimiento, libertad y vida.</p>",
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
      "<p>Para mí es fundamental recordar la importancia del equilibrio y del bienestar integral del ser humano en sus cinco dimensiones: espiritual, mental, emocional, física y social.</p><p>De ahí nace el mensaje de “Tómate tu tiempo”: una invitación a detenernos, respirar, compartir, conversar, disfrutar de la naturaleza, cuidar nuestra salud y vivir el aquí y el ahora.</p>",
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

function splitParagraphs(html: string): {
  lead: string;
  rest: string;
  extraCount: number;
} {
  const cleaned = cleanHtml(normalizeLeymarCase(str(html))).trim();
  if (!cleaned) return { lead: "", rest: "", extraCount: 0 };
  const matches = cleaned.match(/<p[\s\S]*?<\/p>/gi);
  if (matches && matches.length > 1) {
    return {
      lead: matches[0],
      rest: matches.slice(1).join(""),
      extraCount: matches.length - 1,
    };
  }
  const plain = cleaned.replace(/^<p[^>]*>|<\/p>$/gi, "").trim();
  const sentenceSplit = plain.match(/^([^.!?]+[.!?]+)\s+([\s\S]+)$/);
  if (sentenceSplit && sentenceSplit[2].length > 40) {
    return {
      lead: `<p>${sentenceSplit[1].trim()}</p>`,
      rest: `<p>${sentenceSplit[2].trim()}</p>`,
      extraCount: 1,
    };
  }
  return { lead: cleaned, rest: "", extraCount: 0 };
}

const FLUID_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 26,
  mass: 0.85,
};

/**
 * Interactive Vinyl Story Stage ("Lado A · La Historia en 6 Tracks").
 * Combines 120fps GPU-composited spring animations (transform + opacity only, zero blur lag)
 * with pre-mounted images and a silky-smooth expandable drawer.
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
  const chapters = (items.length >= 2 ? items : DEFAULT_CHAPTERS).map((ch) => ({
    ...ch,
    title: normalizeLeymarCase(ch.title),
    subtitle: ch.subtitle ? normalizeLeymarCase(ch.subtitle) : ch.subtitle,
  }));
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [expandedRest, setExpandedRest] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIdx =
    ((activeIdx % chapters.length) + chapters.length) % chapters.length;
  const current = chapters[safeIdx];
  const meta =
    BIO_CHAPTER_META[current.id] || BIO_CHAPTER_META["biography-identity"];
  const { lead, rest, extraCount } = splitParagraphs(current.bodyHtml || "");

  const goTo = (nextIndex: number, dir?: 1 | -1) => {
    const normalized =
      ((nextIndex % chapters.length) + chapters.length) % chapters.length;
    if (normalized === safeIdx) return;
    setDirection(dir ?? (normalized > safeIdx ? 1 : -1));
    setActiveIdx(normalized);
    setExpandedRest(false);
  };

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIdx((prev) => (prev + 1) % chapters.length);
      setExpandedRest(false);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [autoPlay, chapters.length]);

  const stageStyle = {
    "--track-accent": meta.accent,
  } as CSSProperties;

  return (
    <div
      className="story-stage-shell"
      style={stageStyle}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = touchStartX.current - e.changedTouches[0].clientX;
        if (Math.abs(delta) > 45) {
          goTo(delta > 0 ? safeIdx + 1 : safeIdx - 1, delta > 0 ? 1 : -1);
        }
        touchStartX.current = null;
      }}
    >
      {/* Soft radial gradient aura (zero filter:blur GPU cost) */}
      <div className="story-stage-aura" aria-hidden="true" />

      {/* 1. Instagram-Story Style Segmented Progress Bar + Gliding Pill Tabs */}
      <div className="story-stage-top">
        <div
          className="story-segments-bar"
          role="tablist"
          aria-label="Progreso de capítulos"
        >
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

        {/* Scrollable Track Selector Pills with Spring Gliding Indicator */}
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
                  {isCurrent && (
                    <motion.span
                      layoutId="storyTrackActivePill"
                      className="story-track-active-bg"
                      transition={FLUID_SPRING}
                    />
                  )}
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
            <span>
              {autoPlay ? <T text="En curso" /> : <T text="Auto-Play" />}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Main Interactive Vinyl & Story Stage */}
      <div className="story-stage-viewport">
        <div className="story-stage-grid">
          {/* Left / Top: Collector's Album Sleeve + Spinning Vinyl */}
          <div className="story-visual-col">
            <motion.div
              key={`sleeve-${current.id}`}
              initial={{ scale: 0.96, rotate: direction * -1.5 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={FLUID_SPRING}
              className="story-sleeve-assembly"
            >
              {/* Spinning Vinyl Record peeking out from behind the sleeve */}
              <div className="story-vinyl-disc" aria-hidden="true">
                <div className="story-vinyl-grooves" />
                <div className="story-vinyl-label">
                  <span>LEYMAR</span>
                  <i className="story-vinyl-hole" />
                </div>
              </div>

              {/* Portrait Sleeve Card with Pre-Mounted Image Stack */}
              <div className="story-sleeve-card">
                {chapters.map((ch, idx) => {
                  const chMeta =
                    BIO_CHAPTER_META[ch.id] ||
                    BIO_CHAPTER_META["biography-identity"];
                  const chPhoto = safeUrl(ch.image) || chMeta.photo;
                  const isCurrent = idx === safeIdx;
                  return (
                    <Image
                      key={ch.id}
                      src={chPhoto}
                      alt={ch.imageAlt || ch.title}
                      fill
                      priority={idx === 0}
                      unoptimized
                      sizes="(max-width: 860px) 260px, 310px"
                      className={`story-sleeve-img ${
                        isCurrent ? "is-active-img" : "is-hidden-img"
                      }`}
                    />
                  );
                })}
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

                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={`quote-${current.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="story-sleeve-quote-box"
                  >
                    <p>“{meta.quote.replace(/^[“"]|[”"]$/g, "")}”</p>
                    <span>{meta.photoCaption}</span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Right / Bottom: Fluid Spring Narrative Stage */}
          <div className="story-narrative-stage">
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              <motion.div
                key={current.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * 32, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -32, scale: 0.985 }}
                transition={FLUID_SPRING}
                className="story-narrative-col"
              >
                <div className="story-kicker-row">
                  <span className="story-track-kicker">
                    <ChapterIcon name={meta.icon} />
                    <span>{current.subtitle || meta.tag}</span>
                  </span>
                </div>

                {pageHeading && safeIdx === 0 ? (
                  <h1 className="story-stage-title">
                    <LeymarPhrase text={current.title} />
                  </h1>
                ) : (
                  <h2 className="story-stage-title">
                    <LeymarPhrase text={current.title} />
                  </h2>
                )}

                {/* Staggered Bento Meaning Cards */}
                {meta.highlights && meta.highlights.length > 0 && (
                  <div className="story-highlights-row">
                    {meta.highlights.map((hl, i) => (
                      <motion.div
                        key={hl.title}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.04 * (i + 1),
                          duration: 0.28,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="story-highlight-card"
                      >
                        <span className="hl-card-title">{hl.title}</span>
                        <span className="hl-card-desc">{hl.desc}</span>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Lead Paragraph */}
                {lead && (
                  <div
                    className="rich-text story-lead-body"
                    dangerouslySetInnerHTML={{ __html: lead }}
                  />
                )}

                {/* Silky-Smooth GPU CSS Grid Expandable Drawer ("Desplegable") */}
                {extraCount > 0 && (
                  <div className="story-drawer-block">
                    <div
                      className={`story-drawer-grid ${
                        expandedRest ? "is-open" : ""
                      }`}
                    >
                      <div className="story-drawer-inner">
                        <div
                          className="rich-text story-extra-body"
                          dangerouslySetInnerHTML={{ __html: rest }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-expanded={expandedRest}
                      onClick={() => setExpandedRest((v) => !v)}
                      className={`story-expand-btn ${
                        expandedRest ? "is-open" : ""
                      }`}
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
                        className={`expand-chevron ${
                          expandedRest ? "rotated" : ""
                        }`}
                      />
                    </button>
                  </div>
                )}

                {/* Music-Player Style Bottom Control Deck */}
                <div className="story-player-controls">
                  <button
                    type="button"
                    onClick={() => goTo(safeIdx - 1, -1)}
                    className="story-ctrl-btn is-prev"
                    aria-label="Capítulo anterior"
                  >
                    <SkipBack size={15} />
                    <span>
                      <T text="Anterior" />
                    </span>
                  </button>

                  <div className="story-Swipe-hint">
                    <span>TRACK 0{safeIdx + 1} · DESLIZA O TOCA</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => goTo(safeIdx + 1, 1)}
                    className="story-ctrl-btn is-next"
                  >
                    <span>
                      {chapters[(safeIdx + 1) % chapters.length]?.title ||
                        "Siguiente"}
                    </span>
                    <SkipForward size={15} />
                  </button>
                </div>

                {actionSlot && (
                  <div className="story-stage-cta">{actionSlot}</div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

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
          title: normalizeLeymarCase(title || "LEYMAR"),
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
