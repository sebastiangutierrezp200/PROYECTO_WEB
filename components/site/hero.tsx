"use client";
import { T, useTranslation } from "@/components/site/language";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { Block, Theme } from "@/types/cms";
import { safeUrl } from "@/lib/utils";
import { useId } from "react";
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
        <p className="eyebrow">{c.eyebrow}</p>
        <h1>
          {theme.logo && c.title?.toUpperCase() === "LEYMAR" ? (
            <Image
              className="hero-brand-logo"
              src={safeUrl(theme.logo)}
              alt={c.title}
              width={2813}
              height={999}
              priority
              sizes="(min-width: 1100px) 50vw, 88vw"
            />
          ) : (
            c.title
          )}
        </h1>
        <p className="hero-subtitle">{c.subtitle}</p>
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
              <span>{c.title}</span>
              <DiscIcon />
              <span>{c.eyebrow}</span>
            </div>
          </div>
        )}
        <div className="hero-actions">
          {c.cta_label && safeUrl(c.cta_url) && (
            <Link className="button" href={safeUrl(c.cta_url)}>
              <Play size={16} fill="currentColor" />
              {c.cta_label}
            </Link>
          )}
          {c.secondary_label && safeUrl(c.secondary_url) && (
            <Link className="text-link" href={safeUrl(c.secondary_url)}>
              {c.secondary_label}
            </Link>
          )}
        </div>
      </div>
      <div className="hero-bottom">
        <span>{c.bottom_label || t("SALSA · POP · RITMOS COLOMBIANOS")}</span>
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
