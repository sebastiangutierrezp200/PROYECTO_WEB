"use client";

import { T, useTranslation } from "@/components/site/language";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Pause,
  Play,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Block, Theme } from "@/types/cms";
import { safeUrl } from "@/lib/utils";
import { normalizeLeymarCase } from "@/lib/utils/brand";
import { LeymarPhrase } from "./leymar-wordmark";

interface HeroSlide {
  id: string;
  label: string;
  eyebrow: string;
  subtitle: string;
  tagline: string;
  cta_label: string;
  cta_url: string;
  secondary_label: string;
  secondary_url: string;
}

const SLIDE_MS = 9000;
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Hero({ block, theme }: { block: Block; theme: Theme }) {
  const c = block.content;
  const t = useTranslation();
  const gradientId = useId();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failedSource, setFailedSource] = useState("");
  const video = safeUrl(c.video || theme.hero_video);
  const poster = safeUrl(c.image || theme.hero_poster);
  const background = c.background_type || theme.background_style;
  const failed = failedSource === video && !!video;
  const showVideo = background === "video" && !!video && !failed;

  // Slide 1 always mirrors the CMS content; the rest are editorial stories.
  const slides: HeroSlide[] = [
    {
      id: "official",
      label: "Oficial",
      eyebrow: c.eyebrow || "CANTANTE · COMPOSITORA",
      subtitle: c.subtitle || "LA PSICÓLOGA DE LA SALSA",
      tagline: "Música, psicología y sentimiento convertidos en salsa.",
      cta_label: c.cta_label || "ESCUCHAR AHORA",
      cta_url: c.cta_url || "/musica",
      secondary_label: c.secondary_label || "CONOCE A LEYMAR",
      secondary_url: c.secondary_url || "/leymar",
    },
    {
      id: "velas",
      label: "En vivo",
      eyebrow: "CONCIERTOS · EXPERIENCIA ÍNTIMA",
      subtitle: "A LA LUZ DE LAS VELAS",
      tagline: "Salsa romántica y arreglos acústicos en una noche mágica.",
      cta_label: "VER CONCIERTOS",
      cta_url: "/conciertos",
      secondary_label: "VER GALERÍA",
      secondary_url: "/galeria",
    },
    {
      id: "vinilo",
      label: "Sesiones",
      eyebrow: "ESTUDIO · INSPIRACIÓN ANÁLOGA",
      subtitle: "SESIONES EN VINILO",
      tagline: "El groove de los clásicos que inspira la salsa de hoy.",
      cta_label: "VER VIDEOS",
      cta_url: "/videos",
      secondary_label: "EXPLORAR MÚSICA",
      secondary_url: "/musica",
    },
    {
      id: "contacto",
      label: "Eventos",
      eyebrow: "CONTRATACIONES · PRENSA",
      subtitle: "LLEVA LA SALSA A TU EVENTO",
      tagline: "Shows en vivo, colaboraciones y presentaciones privadas.",
      cta_label: "HABLEMOS",
      cta_url: "/contacto",
      secondary_label: "SALA DE PRENSA",
      secondary_url: "/prensa",
    },
  ];

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const progressRef = useRef(0);
  const activeFillRef = useRef<HTMLSpanElement | null>(null);
  const slide = slides[index];

  const go = useCallback(
    (next: number, dir?: 1 | -1) => {
      const normalized = ((next % slides.length) + slides.length) % slides.length;
      if (normalized === index) return;
      progressRef.current = 0;
      setDirection(dir ?? (normalized > index ? 1 : -1));
      setIndex(normalized);
    },
    [index, slides.length],
  );

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now() - (progressRef.current / 100) * SLIDE_MS;
    let raf = 0;
    const tick = (now: number) => {
      const pct = ((now - start) / SLIDE_MS) * 100;
      if (pct >= 100) {
        go(index + 1, 1);
        return;
      }
      progressRef.current = pct;
      if (activeFillRef.current) {
        activeFillRef.current.style.transform = `scaleX(${(pct / 100).toFixed(3)})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, index, go]);

  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!reduced.matches) element.play().catch(() => {});
    const stop = () => {
      if (reduced.matches) element.pause();
    };
    reduced.addEventListener("change", stop);
    return () => reduced.removeEventListener("change", stop);
  }, [video, background]);

  return (
    <section
      className={`artist-hero hero-${background}`}
      style={{
        minHeight: block.styles.height || "100svh",
        textAlign: block.styles.alignment,
        backgroundColor: block.styles.background,
        color: block.styles.color,
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const diff = touchX.current - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 45) {
          const d: 1 | -1 = diff > 0 ? 1 : -1;
          go(index + d, d);
        }
        touchX.current = null;
      }}
    >
      {poster &&
        (background === "image" ||
          (background === "video" && (!video || failed))) && (
          <Image
            src={poster}
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-background"
          />
        )}
      {showVideo && (
        <video
          ref={videoRef}
          className="hero-background"
          muted
          playsInline
          loop
          preload="metadata"
          poster={poster || undefined}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setFailedSource(video)}
        >
          {(c.mobile_video || theme.hero_mobile_video) && (
            <source
              src={safeUrl(c.mobile_video || theme.hero_mobile_video)}
              media="(max-width: 640px)"
            />
          )}
          <source src={video} />
        </video>
      )}
      <div
        className="hero-shade"
        style={{ opacity: block.styles.overlay ?? theme.hero_overlay }}
      />

      <div className="hero-copy">
        <div className="hero-eyebrow-stage">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.p
              key={`eb-${slide.id}`}
              className="eyebrow"
              custom={direction}
              initial={{ opacity: 0, x: direction * 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -18 }}
              transition={{ duration: 0.28, ease: SMOOTH_EASE }}
            >
              {slide.eyebrow}
            </motion.p>
          </AnimatePresence>
        </div>

        <h1>
          {theme.logo && normalizeLeymarCase(c.title || "") === "LEYMAR" ? (
            <HeroBrandLogo src={safeUrl(theme.logo)} alt="LEYMAR" />
          ) : c.title ? (
            <LeymarPhrase text={c.title} />
          ) : null}
        </h1>

        <div className="hero-slide-stage">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={`sub-${slide.id}`}
              className="hero-slide-body"
              custom={direction}
              initial={{
                opacity: 0,
                x: direction * 26,
                y: 4,
              }}
              animate={{
                opacity: 1,
                x: 0,
                y: 0,
              }}
              exit={{
                opacity: 0,
                x: direction * -26,
                y: -4,
              }}
              transition={{ duration: 0.32, ease: SMOOTH_EASE }}
            >
              <p className="hero-subtitle">{slide.subtitle}</p>
              <p className="hero-tagline">{slide.tagline}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {(background === "gradient" || background === "solid") && (
          <div className="isak-hero-art" aria-hidden="true">
            <svg viewBox="0 0 772 320" fill="none">
              <defs>
                <linearGradient
                  id={gradientId}
                  x1="12"
                  y1="107"
                  x2="752"
                  y2="66"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="var(--primary)" />
                  <stop offset=".46" stopColor="var(--yellow)" />
                  <stop offset="1" stopColor="var(--primary)" />
                </linearGradient>
              </defs>
              <path
                className="hero-art-path"
                d="M12 104.315C34.6667 116.269 92.8 137.913 144 128.853C208 117.528 317 33.5324 356 27.8698C395 22.2072 502 20 530 79.1463C557.711 137.682 582 217 477 281.743C423.902 314.483 308 281.433 365 188C422 94.5672 544 65.6205 597 81.6645C650 97.7085 732 88.2708 752 64.6767"
                stroke={`url(#${gradientId})`}
                strokeWidth="48"
                strokeLinecap="round"
              />
            </svg>
            <div className="isak-music-seal">
              <span>{c.title}</span>
              <DiscIcon />
              <span>{c.eyebrow}</span>
            </div>
          </div>
        )}

        <div className="hero-actions-stage">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={`cta-${slide.id}`}
              className="hero-actions"
              custom={direction}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: SMOOTH_EASE }}
            >
              {safeUrl(slide.cta_url) && (
                <Link
                  className="button hero-cta-btn"
                  href={safeUrl(slide.cta_url)}
                >
                  <span className="btn-shimmer-sweep" aria-hidden="true" />
                  <Play size={16} fill="currentColor" />
                  {slide.cta_label}
                </Link>
              )}
              {safeUrl(slide.secondary_url) && (
                <Link
                  className="text-link hero-secondary-link"
                  href={safeUrl(slide.secondary_url)}
                >
                  {slide.secondary_label}
                  <span className="arrow-hover" aria-hidden="true">
                    →
                  </span>
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Compact slide navigator with smooth gliding active pill */}
        <div
          className="hero-slider"
          role="group"
          aria-label={t("Historias destacadas")}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <button
            type="button"
            className="hero-slider-arrow"
            onClick={() => go(index - 1, -1)}
            aria-label={t("Anterior")}
          >
            <ChevronLeft size={15} />
          </button>
          <div className="hero-slider-steps">
            {slides.map((s, i) => {
              const isActive = i === index;
              const isDone = i < index;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`hero-slider-step ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}
                  onClick={() => go(i)}
                  aria-label={s.label}
                  aria-current={isActive ? "true" : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="heroSlideActivePill"
                      className="step-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 26,
                        mass: 0.8,
                      }}
                    />
                  )}
                  <span className="step-label">
                    <b>0{i + 1}</b> {s.label}
                  </span>
                  <span className="step-track">
                    <span
                      ref={isActive ? activeFillRef : undefined}
                      className={`step-fill ${isActive ? "is-running" : ""}`}
                      style={{
                        transform: `scaleX(${isActive ? 0 : isDone ? 1 : 0})`,
                      }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="hero-slider-arrow"
            onClick={() => setPaused((v) => !v)}
            aria-label={t(paused ? "Reanudar" : "Pausar")}
          >
            {paused ? <Play size={12} fill="currentColor" /> : <Pause size={12} />}
          </button>
          <button
            type="button"
            className="hero-slider-arrow"
            onClick={() => go(index + 1, 1)}
            aria-label={t("Siguiente")}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="hero-bottom">
        <span className="hero-bottom-left">
          {c.bottom_label || t("SALSA · POP · RITMOS COLOMBIANOS")}
          <span className="equalizer-bars-inline" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </span>
        {showVideo && (
          <div className="row">
            <button
              className="icon-button"
              aria-label={t(playing ? "Pausar video" : "Reproducir video")}
              onClick={() => {
                if (playing) videoRef.current?.pause();
                else videoRef.current?.play().catch(() => {});
              }}
            >
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            {c.audio_control === "true" && (
              <button
                className="icon-button"
                aria-label={t(muted ? "Activar sonido" : "Silenciar")}
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.muted = !muted;
                    setMuted(!muted);
                  }
                }}
              >
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
            )}
          </div>
        )}
        <a
          href="#after-hero"
          className="scroll-indicator"
          aria-label={t("Explorar la página")}
        >
          <span />
          <T text={"EXPLORA"} />
        </a>
      </div>
    </section>
  );
}

function HeroBrandLogo({ src, alt }: { src: string; alt: string }) {
  const stageRef = useRef<HTMLSpanElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--logo-rx", `${(-ny * 12).toFixed(2)}deg`);
    el.style.setProperty("--logo-ry", `${(nx * 14).toFixed(2)}deg`);
    el.style.setProperty("--spot-x", `${((nx + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--spot-y", `${((ny + 0.5) * 100).toFixed(1)}%`);
  };

  const handleLeave = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--logo-rx", "0deg");
    el.style.setProperty("--logo-ry", "0deg");
    el.style.setProperty("--spot-x", "50%");
    el.style.setProperty("--spot-y", "50%");
  };

  return (
    <motion.span
      ref={stageRef}
      className="hero-logo-stage"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      initial={{ opacity: 0, scale: 0.9, y: 16, filter: "blur(12px)" }}
      animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 1.05, ease: SMOOTH_EASE }}
      style={
        {
          "--logo-mask": `url("${src}")`,
        } as React.CSSProperties
      }
    >
      <span className="hero-logo-backlight" aria-hidden="true" />
      <span className="hero-logo-tilt">
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="hero-logo-echo"
        />
        <Image
          className="hero-brand-logo"
          src={src}
          alt={alt}
          width={2813}
          height={999}
          priority
          sizes="(min-width: 1100px) 50vw, 88vw"
        />
        <span className="hero-logo-shimmer" aria-hidden="true" />
        <span className="hero-logo-glints" aria-hidden="true">
          <i className="glint g-1">✦</i>
          <i className="glint g-2">✦</i>
          <i className="glint g-3">♪</i>
          <i className="glint g-4">✦</i>
        </span>
      </span>
    </motion.span>
  );
}

function DiscIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none">
      <ellipse cx="32" cy="32" rx="12" ry="27" stroke="currentColor" />
      <ellipse
        cx="32"
        cy="32"
        rx="20"
        ry="27"
        stroke="currentColor"
        transform="rotate(-25 32 32)"
      />
      <ellipse
        cx="32"
        cy="32"
        rx="20"
        ry="27"
        stroke="currentColor"
        transform="rotate(25 32 32)"
      />
    </svg>
  );
}
