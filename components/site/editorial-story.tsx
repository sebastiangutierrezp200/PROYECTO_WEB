"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  Sparkles,
  Heart,
  Compass,
  Clock,
  Award,
  Crown,
  Music2,
  Flame,
  Quote,
} from "lucide-react";
import { cleanHtml } from "@/lib/utils/sanitize";
import { str, safeUrl } from "@/lib/utils";
import { T } from "./language";

interface ChapterMeta {
  tag: string;
  photo: string;
  photoCaption: string;
  photoLocation: string;
  icon: "crown" | "sparkles" | "heart" | "compass" | "clock" | "award" | "music";
  pills: { label: string; value: string }[];
  pullQuote?: string;
}

const BIO_CHAPTER_META: Record<string, ChapterMeta> = {
  "biography-identity": {
    tag: "CAPÍTULO 01 · IDENTIDAD & SIGNIFICADO",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
    photoCaption: "Concierto a la Luz de las Velas",
    photoLocation: "Leydi Marcela Satizabal Campo",
    icon: "crown",
    pills: [
      { label: "LEY", value: "Orden, justicia, equidad y bien común" },
      { label: "MAR", value: "Profundidad, amplitud, libertad y vida" },
    ],
    pullQuote: "“Ley” es orden y justicia; “Mar” es profundidad, movimiento, libertad y vida.",
  },
  "biography-essence": {
    tag: "CAPÍTULO 02 · ESENCIA & ALEGRÍA",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.13%20PM.jpeg",
    photoCaption: "Noche de Gala & Escenario",
    photoLocation: "Cantante · Compositora · DJ",
    icon: "sparkles",
    pills: [
      { label: "FE & VIDA", value: "Cristiana, optimista y perseverante" },
      { label: "ESCENARIO", value: "Cantante, bailarina y DJ en vivo" },
      { label: "ESTILO", value: "Clásica, natural, auténtica y femenina" },
    ],
    pullQuote: "La música y la alegría son mi puente para conectar, transmitir emociones y hacer sonreír.",
  },
  "biography-faith": {
    tag: "CAPÍTULO 03 · RESILIENCIA & FE",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.11%20PM.jpeg",
    photoCaption: "Nuevos Horizontes & Gratitud",
    photoLocation: "Fe, Familia & Propósito",
    icon: "heart",
    pills: [
      { label: "DIRECCIÓN", value: "Dolor entregado en manos de Dios" },
      { label: "PILARES", value: "Pastores, padres, hermanos, sobrinos y amigos" },
      { label: "APRENDIZAJE", value: "Cada persona aporta a nuestro crecimiento" },
    ],
    pullQuote: "He decidido entregar todo mi dolor a Dios; Él me brinda dirección y discernimiento.",
  },
  "biography-service": {
    tag: "CAPÍTULO 04 · PROPÓSITO & VALORES",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.04.08%20PM.jpeg",
    photoCaption: "Espíritu Emprendedor & Servicio",
    photoLocation: "Integridad · Comunidad · Perdón",
    icon: "compass",
    pills: [
      { label: "VOCACIÓN", value: "Derechos humanos, niñez, mayores y naturaleza" },
      { label: "VALORES", value: "Servicio excelente, respeto y hacer lo correcto" },
      { label: "PERDÓN", value: "Sanar, pedir perdón y reparar con acciones" },
    ],
    pullQuote: "Aunque me hayan hecho daño, elijo perdonar. De los errores se aprende; solo Dios es perfecto.",
  },
  "biography-wellbeing": {
    tag: "CAPÍTULO 05 · FILOSOFÍA DE VIDA",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.12%20PM.jpeg",
    photoCaption: "Conexión con el Presente & la Naturaleza",
    photoLocation: "Bienestar Integral · 5 Dimensiones",
    icon: "clock",
    pills: [
      { label: "5 DIMENSIONES", value: "Espiritual · Mental · Emocional · Física · Social" },
      { label: "EQUILIBRIO", value: "Pausas conscientes frente al ritmo digital" },
    ],
    pullQuote: "“Tómate tu tiempo”: respirar, conversar, disfrutar la naturaleza y vivir el aquí y el ahora.",
  },
  "biography-saty": {
    tag: "CAPÍTULO 06 · EMPRESA & VISIÓN",
    photo: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.14%20PM.jpeg",
    photoCaption: "Reconocimiento en Sound Dojo Studio",
    photoLocation: "SATY PRODUCTIONS LLC · Texas, USA",
    icon: "award",
    pills: [
      { label: "ORIGEN", value: "“Saty” · Apodo de infancia por Satizabal" },
      { label: "SELLO OFICIAL", value: "SATY PRODUCTIONS LLC · Texas, USA" },
      { label: "MISIÓN", value: "Justicia, integridad y un corazón dispuesto a servir" },
    ],
    pullQuote: "Unir el significado de la justicia y la inmensidad del mar con un corazón amplio y dispuesto a servir.",
  },
};

function ChapterIcon({ name }: { name: ChapterMeta["icon"] }) {
  switch (name) {
    case "crown":
      return <Crown size={16} />;
    case "sparkles":
      return <Sparkles size={16} />;
    case "heart":
      return <Heart size={16} />;
    case "compass":
      return <Compass size={16} />;
    case "clock":
      return <Clock size={16} />;
    case "award":
      return <Award size={16} />;
    default:
      return <Music2 size={16} />;
  }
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
  const cardRef = useRef<HTMLDivElement>(null);
  const meta = BIO_CHAPTER_META[blockId];
  const resolvedPhoto = safeUrl(image) || meta?.photo || "";
  const isReversed = index % 2 === 1;
  const chapterNumber = String(index + 1).padStart(2, "0");

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(0)}px`);
    el.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(0)}px`);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={`editorial-story-card ${resolvedPhoto ? "has-visual" : "text-only"} ${
        isReversed ? "is-reversed" : ""
      }`}
    >
      {/* Interactive cursor spotlight */}
      <div className="editorial-card-spotlight" aria-hidden="true" />
      {/* Decorative watermark number */}
      <span className="editorial-watermark-num" aria-hidden="true">
        {chapterNumber}
      </span>

      <div className="editorial-story-grid">
        {/* Narrative Column */}
        <div className="editorial-story-copy">
          <div className="editorial-meta-bar">
            <span className="editorial-chapter-pill">
              <span className="chapter-icon-wrap">
                <ChapterIcon name={meta?.icon || "music"} />
              </span>
              <span>
                {subtitle || meta?.tag || `HISTORIA OFICIAL · ${chapterNumber}`}
              </span>
            </span>
            <span className="editorial-audio-pulse" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>

          {title &&
            (pageHeading && index === 0 ? (
              <h1 className="editorial-story-title">{title}</h1>
            ) : (
              <h2 className="editorial-story-title">{title}</h2>
            ))}

          {meta?.pullQuote && (
            <blockquote className="editorial-pull-quote">
              <Quote size={18} className="pull-quote-icon" aria-hidden="true" />
              <span>{meta.pullQuote}</span>
            </blockquote>
          )}

          {bodyHtml && (
            <div
              className="rich-text editorial-rich-body"
              dangerouslySetInnerHTML={{ __html: cleanHtml(str(bodyHtml)) }}
            />
          )}

          {meta?.pills && meta.pills.length > 0 && (
            <div className="editorial-pillars-grid">
              {meta.pills.map((pill) => (
                <div key={pill.label} className="editorial-pillar-chip">
                  <span className="pillar-chip-label">{pill.label}</span>
                  <span className="pillar-chip-value">{pill.value}</span>
                </div>
              ))}
            </div>
          )}

          {actionSlot && <div className="editorial-story-actions">{actionSlot}</div>}
        </div>

        {/* Visual Portrait Column */}
        {resolvedPhoto && (
          <div className="editorial-story-visual">
            <div className="editorial-photo-frame">
              <div className="editorial-photo-glow" aria-hidden="true" />
              <div className="editorial-photo-inner">
                <Image
                  src={resolvedPhoto}
                  alt={imageAlt || meta?.photoCaption || title || "Leymar"}
                  fill
                  unoptimized
                  sizes="(max-width: 900px) 92vw, 38vw"
                  className="editorial-photo-img"
                />
                <div className="editorial-photo-shade" />
                <span className="editorial-frame-badge">
                  <Flame size={12} />
                  <span>{ chapterNumber } · LEYMAR</span>
                </span>
                {(meta?.photoCaption || imageAlt) && (
                  <div className="editorial-photo-caption">
                    <strong>{meta?.photoCaption || title}</strong>
                    {meta?.photoLocation && <span>{meta.photoLocation}</span>}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function BiographyChapterNav({
  items,
}: {
  items: { id: string; title: string }[];
}) {
  if (items.length < 2) return null;
  return (
    <nav className="bio-chapter-nav" aria-label="Capítulos de la historia de Leymar">
      <div className="bio-chapter-nav-inner">
        <span className="bio-nav-kicker">
          <Sparkles size={13} />
          <T text="HISTORIA OFICIAL" />
        </span>
        <div className="bio-nav-pills">
          {items.map((item, idx) => (
            <a
              key={item.id}
              href={`#section-${item.id}`}
              className="bio-nav-pill"
            >
              <b>0{idx + 1}</b>
              <span>{item.title}</span>
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
