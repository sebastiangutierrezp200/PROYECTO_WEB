"use client";

import { T, useTranslation } from "@/components/site/language";
import { useEffect, useRef, useState, useId, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Pause,
  Play,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Flame,
  Sparkles,
  Music,
  Radio,
  SlidersHorizontal,
} from "lucide-react";
import type { Block, Theme } from "@/types/cms";
import { safeUrl } from "@/lib/utils";
import { FloatingVinylBackground } from "./floating-vinyl";

interface HeroSlide {
  id: string;
  badge: string;
  eyebrow: string;
  title: string;
  useLogo?: boolean;
  subtitle: string;
  tagline?: string;
  cta_label: string;
  cta_url: string;
  secondary_label?: string;
  secondary_url?: string;
  iconName: "disc" | "flame" | "music" | "sparkles";
}

const SLIDE_DURATION_MS = 6500;

export function Hero({ block, theme }: { block: Block; theme: Theme }) {
  const c = block.content;
  const t = useTranslation();
  const gradientId = useId();
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failedSource, setFailedSource] = useState("");

  const video = safeUrl(c.video || theme.hero_video);
  const poster = safeUrl(c.image || theme.hero_poster);
  const background = c.background_type || theme.background_style;
  const failed = failedSource === video && !!video;
  const showVideo = background === "video" && !!video && !failed;

  // Multi-Slide Hero Slides (Slide 0 dynamically preserves CMS content)
  const slides: HeroSlide[] = [
    {
      id: "official",
      badge: "LANZAMIENTO OFICIAL",
      eyebrow: c.eyebrow || "CANTANTE · COMPOSITORA",
      title: c.title || "LEYMAR",
      useLogo: Boolean(theme.logo && (c.title?.toUpperCase() === "LEYMAR" || !c.title)),
      subtitle: c.subtitle || "LA PSICÓLOGA DE LA SALSA",
      tagline:
        "Música, psicología y sentimiento convertidos en salsa: canciones que sanan el alma y encienden el baile.",
      cta_label: c.cta_label || "ESCUCHAR AHORA",
      cta_url: c.cta_url || "/musica",
      secondary_label: c.secondary_label || "CONOCE A LEYMAR",
      secondary_url: c.secondary_url || "/leymar",
      iconName: "disc",
    },
    {
      id: "candlelight",
      badge: "CONCIERTOS EN VIVO",
      eyebrow: "EXPERIENCIA ÍNTIMA & ACÚSTICA",
      title: "A LA LUZ DE LAS VELAS",
      useLogo: false,
      subtitle: "ROMANCE, MAGIA & CLÁSICOS ETERNOS",
      tagline:
        "Una atmósfera mágica rodeada de cientos de velas cálidas interpretando salsa romántica y arreglos acústicos.",
      cta_label: "VER PRÓXIMOS CONCIERTOS",
      cta_url: "/conciertos",
      secondary_label: "VER GALERÍA DE FOTOS",
      secondary_url: "/galeria",
      iconName: "flame",
    },
    {
      id: "vinyl-sessions",
      badge: "SESIONES DE ESTUDIO",
      eyebrow: "INSPIRACIÓN ANÁLOGA & GROOVE",
      title: "SESIONES EN VINILO",
      useLogo: false,
      subtitle: "HOMENAJE A MICHAEL JACKSON & LA SALSA",
      tagline:
        "Respeto a las leyendas del pop y el groove en vinilo: calidez del sonido puro que enriquece la salsa moderna.",
      cta_label: "VER VIDEOS OFICIALES",
      cta_url: "/videos",
      secondary_label: "EXPLORAR VINILOS",
      secondary_url: "/galeria",
      iconName: "music",
    },
    {
      id: "sound-dojo",
      badge: "EXCELENCIA SONORA",
      eyebrow: "PRODUCCIÓN DE ALTA FIDELIDAD",
      title: "SOUND DOJO STUDIO",
      useLogo: false,
      subtitle: "DISCIPLINA, ARREGLOS & PASIÓN",
      tagline:
        "Formación constante y calidad en cada arreglo: timbales, piano y metales afinados con la más alta exigencia.",
      cta_label: "EXPLORAR MÚSICA",
      cta_url: "/musica",
      secondary_label: "CONTACTO & EVENTOS",
      secondary_url: "/contacto",
      iconName: "sparkles",
    },
  ];

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [slideDirection, setSlideDirection] = useState<"next" | "prev">("next");

  const activeSlide = slides[activeSlideIndex] || slides[0];

  const nextSlide = useCallback(() => {
    setSlideDirection("next");
    setActiveSlideIndex((prev) => (prev + 1) % slides.length);
    setProgress(0);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setSlideDirection("prev");
    setActiveSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
    setProgress(0);
  }, [slides.length]);

  const goToSlide = (index: number) => {
    setSlideDirection(index > activeSlideIndex ? "next" : "prev");
    setActiveSlideIndex(index);
    setProgress(0);
  };

  // Auto-advance progress timer
  useEffect(() => {
    if (isPaused) return;

    const intervalStep = 50;
    const stepIncrement = (intervalStep / SLIDE_DURATION_MS) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          nextSlide();
          return 0;
        }
        return prev + stepIncrement;
      });
    }, intervalStep);

    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  // Touch Swipe gesture support
  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  // Video autoplay with reduced-motion check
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
      ref={heroRef}
      className={`artist-hero hero-${background}`}
      style={{
        minHeight: block.styles.height || "100svh",
        textAlign: block.styles.alignment,
        backgroundColor: block.styles.background,
        color: block.styles.color,
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 3D Floating Vinyl Record Background Animation */}
      <FloatingVinylBackground variant="hero" interactive={true} />

      {/* Poster Background */}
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

      {/* Video Background */}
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

      {/* Hero Shade / Darkening Layer */}
      <div
        className="hero-shade"
        style={{ opacity: block.styles.overlay ?? theme.hero_overlay }}
      />

      {/* Interactive Hero Slidebar (Top Navigation & Progress) */}
      <div className="hero-slidebar-container" aria-label="Control de diapositivas del Hero">
        <div className="hero-slidebar-glass">
          {/* Slide Switcher Pills */}
          <div className="hero-slidebar-tabs">
            {slides.map((s, idx) => {
              const isActive = idx === activeSlideIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`hero-slide-pill ${isActive ? "active" : ""}`}
                  aria-label={`Ver diapositiva: ${s.title}`}
                  aria-current={isActive ? "true" : undefined}
                >
                  <span className="pill-dot" />
                  <span className="pill-num">0{idx + 1}</span>
                  <span className="pill-title">{s.title}</span>
                  {isActive && (
                    <div className="pill-progress-track">
                      <div
                        className="pill-progress-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Controls: Prev, Pause/Play, Next */}
          <div className="hero-slidebar-controls">
            <button
              type="button"
              onClick={prevSlide}
              className="slidebar-ctrl-btn"
              aria-label="Diapositiva anterior"
              title="Anterior"
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="slidebar-ctrl-btn is-play-pause"
              aria-label={isPaused ? "Reanudar pase automático" : "Pausar"}
              title={isPaused ? "Reanudar" : "Pausar"}
            >
              {isPaused ? <Play size={13} fill="currentColor" /> : <Pause size={13} />}
            </button>

            <button
              type="button"
              onClick={nextSlide}
              className="slidebar-ctrl-btn"
              aria-label="Siguiente diapositiva"
              title="Siguiente"
            >
              <ChevronRight size={16} />
            </button>

            <span className="slidebar-counter">
              <span className="counter-curr">0{activeSlideIndex + 1}</span>
              <span className="counter-sep">/</span>
              <span className="counter-total">0{slides.length}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Hero Copy (Animated Slide Content) */}
      <div
        key={`slide-${activeSlide.id}`}
        className={`hero-copy hero-slide-motion motion-${slideDirection}`}
      >
        <div className="hero-badge-row">
          <span className="hero-slide-badge">
            <span className="badge-pulse-glow" />
            {activeSlide.iconName === "disc" && <Disc3 size={13} className="spin-icon" />}
            {activeSlide.iconName === "flame" && <Flame size={13} />}
            {activeSlide.iconName === "music" && <Music size={13} />}
            {activeSlide.iconName === "sparkles" && <Sparkles size={13} />}
            <span>{activeSlide.badge}</span>
          </span>
          <p className="eyebrow">{activeSlide.eyebrow}</p>
        </div>

        <h1>
          {activeSlide.useLogo && theme.logo ? (
            <Image
              className="hero-brand-logo"
              src={safeUrl(theme.logo)}
              alt={activeSlide.title}
              width={2813}
              height={999}
              priority
              sizes="(min-width: 1100px) 50vw, 88vw"
            />
          ) : (
            <span className="hero-title-text">{activeSlide.title}</span>
          )}
        </h1>

        <p className="hero-subtitle">{activeSlide.subtitle}</p>

        {activeSlide.tagline && (
          <p className="hero-tagline">{activeSlide.tagline}</p>
        )}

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
                d="M12 104.315C34.6667 116.269 92.8 137.913 144 128.853C208 117.528 317 33.5324 356 27.8698C395 22.2072 502 20 530 79.1463C557.711 137.682 582 217 477 281.743C423.902 314.483 308 281.433 365 188C422 94.5672 544 65.6205 597 81.6645C650 97.7085 732 88.2708 752 64.6767"
                stroke={`url(#${gradientId})`}
                strokeWidth="48"
                strokeLinecap="round"
              />
            </svg>
            <div className="isak-music-seal">
              <span>{activeSlide.title}</span>
              <DiscIcon />
              <span>{activeSlide.eyebrow}</span>
            </div>
          </div>
        )}

        <div className="hero-actions">
          {activeSlide.cta_label && safeUrl(activeSlide.cta_url) && (
            <Link className="button hero-cta-btn" href={safeUrl(activeSlide.cta_url)}>
              <span className="btn-shimmer-sweep" aria-hidden="true" />
              <Play size={16} fill="currentColor" />
              <span>{activeSlide.cta_label}</span>
            </Link>
          )}
          {activeSlide.secondary_label && safeUrl(activeSlide.secondary_url) && (
            <Link className="text-link hero-secondary-link" href={safeUrl(activeSlide.secondary_url)}>
              <span>{activeSlide.secondary_label}</span>
              <span className="arrow-hover">→</span>
            </Link>
          )}
        </div>
      </div>

      {/* Hero Bottom Bar */}
      <div className="hero-bottom">
        <div className="hero-bottom-left">
          <span>{c.bottom_label || t("SALSA · POP · RITMOS COLOMBIANOS")}</span>
          <span className="equalizer-bars-inline" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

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
