"use client";

import Image from "next/image";
import { useState } from "react";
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
  ArrowRight,
} from "lucide-react";
import { cleanHtml } from "@/lib/utils/sanitize";
import { str, safeUrl } from "@/lib/utils";
import { T } from "./language";

interface ChapterMeta {
  tag: string;
  summary: string;
  photo: string;
  icon: "crown" | "sparkles" | "heart" | "compass" | "clock" | "award" | "music";
  chips: string[];
}

const BIO_CHAPTER_META: Record<string, ChapterMeta> = {
  "biography-identity": {
    tag: "Identidad & Significado",
    summary: "El origen de Ley Mar: orden, justicia, profundidad y libertad.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
    icon: "crown",
    chips: ["LEY · Orden y Justicia", "MAR · Libertad y Vida"],
  },
  "biography-essence": {
    tag: "Esencia & Alegría",
    summary: "Mujer de fe, cantante, bailarina y DJ que conecta corazones.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.13%20PM.jpeg",
    icon: "sparkles",
    chips: ["Cantante & DJ", "Fe & Optimismo", "Autenticidad"],
  },
  "biography-faith": {
    tag: "Historia & Fe",
    summary: "Resiliencia, gratitud familiar y dirección en manos de Dios.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.11%20PM.jpeg",
    icon: "heart",
    chips: ["Resiliencia", "Familia & Propósito"],
  },
  "biography-service": {
    tag: "Emprender & Servir",
    summary: "Vocación social, integridad, perdón y compromiso con la comunidad.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.08%20PM.jpeg",
    icon: "compass",
    chips: ["Derechos Humanos", "Servicio Excelente", "Perdón"],
  },
  "biography-wellbeing": {
    tag: "Tómate Tu Tiempo",
    summary: "Equilibrio integral en las 5 dimensiones del ser humano.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.12%20PM.jpeg",
    icon: "clock",
    chips: ["5 Dimensiones", "Aquí y Ahora", "Naturaleza"],
  },
  "biography-saty": {
    tag: "SATY PRODUCTIONS",
    summary: "De un apodo familiar de infancia a sello oficial en Texas, EE. UU.",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.14%20PM.jpeg",
    icon: "award",
    chips: ["SATY PRODUCTIONS LLC", "Texas, USA"],
  },
};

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
 * Multi-chapter interactive accordion deck (used on /leymar or any page with multiple rich_text sections).
 * Mobile-first, sleek, expandable ("desplegable") with zero visual clutter.
 */
export function BiographyAccordionDeck({
  items,
  pageHeading = false,
}: {
  items: AccordionChapterItem[];
  pageHeading?: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id || null);

  if (!items.length) return null;

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === openId),
  );
  const activeItem = items[activeIndex] || items[0];
  const activeMeta = BIO_CHAPTER_META[activeItem.id];
  const activePhoto = safeUrl(activeItem.image) || activeMeta?.photo || "";

  return (
    <div className="bio-deck-shell">
      {/* Top Compact Header with Active Chapter Preview Pill */}
      <div className="bio-deck-header">
        <div className="bio-deck-header-left">
          <span className="bio-deck-kicker">
            <Sparkles size={12} />
            <T text="HISTORIA INTERACTIVA · TOCA PARA DESPLEGAR" />
          </span>
          {pageHeading ? (
            <h1 className="bio-deck-main-title">
              {items[0]?.title || "Soy Ley Mar"}
            </h1>
          ) : (
            <h2 className="bio-deck-main-title">
              {items[0]?.title || "Soy Ley Mar"}
            </h2>
          )}
        </div>

        {/* Mini Visual Preview Pill that updates dynamically with active chapter */}
        {activePhoto && (
          <div className="bio-deck-live-pill">
            <div className="bio-deck-live-thumb">
              <Image
                src={activePhoto}
                alt={activeItem.title}
                fill
                unoptimized
                sizes="56px"
              />
            </div>
            <div className="bio-deck-live-info">
              <span className="bio-deck-live-step">
                CAPÍTULO {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")}
              </span>
              <strong>{activeItem.title}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Quick Horizontal Step Dots for Mobile & Desktop */}
      <div className="bio-deck-progress-bar" role="tablist" aria-label="Capítulos">
        {items.map((item, idx) => {
          const isOpen = item.id === openId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className={`bio-step-chip ${isOpen ? "is-active" : ""}`}
            >
              <b>0{idx + 1}</b>
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      {/* Expandable Accordion List ("Desplegable") */}
      <div className="bio-accordion-list">
        {items.map((item, idx) => {
          const isOpen = item.id === openId;
          const meta = BIO_CHAPTER_META[item.id];
          const photo = safeUrl(item.image) || meta?.photo || "";
          const num = String(idx + 1).padStart(2, "0");
          const nextItem = items[(idx + 1) % items.length];

          return (
            <div
              key={item.id}
              id={`section-${item.id}`}
              className={`bio-accordion-item ${isOpen ? "is-open" : ""}`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="bio-accordion-trigger"
              >
                <div className="bio-trigger-left">
                  <span className="bio-trigger-num">{num}</span>
                  <span className="bio-trigger-icon">
                    <ChapterIcon name={meta?.icon || "music"} />
                  </span>
                  <div className="bio-trigger-titles">
                    <div className="bio-trigger-title-row">
                      <span className="bio-trigger-title">{item.title}</span>
                      {(item.subtitle || meta?.tag) && (
                        <span className="bio-trigger-tag">
                          {item.subtitle || meta?.tag}
                        </span>
                      )}
                    </div>
                    {!isOpen && meta?.summary && (
                      <p className="bio-trigger-summary">{meta.summary}</p>
                    )}
                  </div>
                </div>

                <span className="bio-trigger-Action">
                  <span className="bio-trigger-action-label">
                    {isOpen ? <T text="Cerrar" /> : <T text="Leer" />}
                  </span>
                  <span className={`bio-trigger-chevron ${isOpen ? "rotated" : ""}`}>
                    <ChevronDown size={18} />
                  </span>
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      height: { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
                      opacity: { duration: 0.25 },
                    }}
                    className="bio-accordion-panel-wrap"
                  >
                    <div className="bio-accordion-panel">
                      {/* Compact top row inside drawer: thumbnail + chips */}
                      {(photo || (meta?.chips && meta.chips.length > 0)) && (
                        <div className="bio-panel-top">
                          {photo && (
                            <div className="bio-panel-avatar">
                              <Image
                                src={photo}
                                alt={item.imageAlt || item.title}
                                fill
                                unoptimized
                                sizes="96px"
                              />
                            </div>
                          )}
                          {meta?.chips && meta.chips.length > 0 && (
                            <div className="bio-panel-chips">
                              {meta.chips.map((chip) => (
                                <span key={chip} className="bio-mini-chip">
                                  {chip}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Clean readable narrative body */}
                      {item.bodyHtml && (
                        <div
                          className="rich-text bio-panel-body"
                          dangerouslySetInnerHTML={{
                            __html: cleanHtml(str(item.bodyHtml)),
                          }}
                        />
                      )}

                      {/* Footer inside drawer: CTA + Next Chapter quick button */}
                      <div className="bio-panel-footer">
                        {item.ctaLabel && safeUrl(item.ctaUrl) ? (
                          <a
                            href={safeUrl(item.ctaUrl)}
                            className="button button-sm"
                          >
                            {item.ctaLabel}
                          </a>
                        ) : (
                          <span />
                        )}

                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setOpenId(nextItem.id)}
                            className="bio-next-chapter-btn"
                          >
                            <span>
                              {idx + 1 < items.length
                                ? `Siguiente: ${nextItem.title}`
                                : `Volver al inicio: ${nextItem.title}`}
                            </span>
                            <ArrowRight size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Single expandable rich_text card (used when a page has just 1 rich_text section, e.g. on Homepage).
 * Compact by default with a smooth "Desplegar historia" toggle so mobile stays super clean.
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
  const [expanded, setExpanded] = useState(false);
  const meta = BIO_CHAPTER_META[blockId];
  const photo = safeUrl(image) || meta?.photo || "";
  const cleaned = cleanHtml(str(bodyHtml));

  return (
    <div className={`bio-single-card ${expanded ? "is-expanded" : ""}`}>
      <div className="bio-single-top">
        <div className="bio-single-heading">
          {photo && (
            <div className="bio-single-avatar">
              <Image
                src={photo}
                alt={imageAlt || title || "Leymar"}
                fill
                unoptimized
                sizes="72px"
              />
            </div>
          )}
          <div>
            <span className="bio-deck-kicker">
              <Sparkles size={12} />
              <span>{subtitle || meta?.tag || "PERFIL OFICIAL"}</span>
            </span>
            {title &&
              (pageHeading && index === 0 ? (
                <h1 className="bio-single-title">{title}</h1>
              ) : (
                <h2 className="bio-single-title">{title}</h2>
              ))}
          </div>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="bio-expand-pill"
        >
          <span>
            {expanded ? (
              <T text="Ocultar detalles" />
            ) : (
              <T text="Desplegar historia" />
            )}
          </span>
          <span className={`bio-trigger-chevron ${expanded ? "rotated" : ""}`}>
            <ChevronDown size={16} />
          </span>
        </button>
      </div>

      {/* Short preview always visible when collapsed */}
      {!expanded && (
        <p className="bio-single-preview">
          {meta?.summary ||
            cleaned.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 155) +
              "…"}
        </p>
      )}

      {/* Expandable full story */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="single-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.24 },
            }}
            className="bio-accordion-panel-wrap"
          >
            <div className="bio-single-expanded-inner">
              {meta?.chips && (
                <div className="bio-panel-chips">
                  {meta.chips.map((chip) => (
                    <span key={chip} className="bio-mini-chip">
                      {chip}
                    </span>
                  ))}
                </div>
              )}
              {cleaned && (
                <div
                  className="rich-text bio-panel-body"
                  dangerouslySetInnerHTML={{ __html: cleaned }}
                />
              )}
              {actionSlot && (
                <div className="bio-single-actions">{actionSlot}</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!expanded && actionSlot && (
        <div className="bio-single-actions-compact">{actionSlot}</div>
      )}
    </div>
  );
}
