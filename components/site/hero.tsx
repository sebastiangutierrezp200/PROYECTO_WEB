"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { Block, Theme } from "@/types/cms";
import { safeUrl } from "@/lib/utils";
export function Hero({ block, theme }: { block: Block; theme: Theme }) {
  const c = block.content;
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
        <h1>{c.title}</h1>
        <p className="hero-subtitle">{c.subtitle}</p>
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
        <span>{c.bottom_label || "SALSA · POP · RITMOS COLOMBIANOS"}</span>
        {showVideo && (
          <div className="row">
            <button
              className="icon-button"
              aria-label={playing ? "Pausar video" : "Reproducir video"}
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
                aria-label={muted ? "Activar sonido" : "Silenciar"}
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
          aria-label="Explorar la página"
        >
          <span />
          EXPLORA
        </a>
      </div>
    </section>
  );
}
