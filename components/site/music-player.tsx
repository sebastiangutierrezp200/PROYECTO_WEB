"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect, type CSSProperties } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Heart,
  Repeat,
  Shuffle,
  Disc3,
  Sparkles,
  Music2,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import type { RecordData } from "@/types/cms";
import { str, safeUrl } from "@/lib/utils";
import { cleanHtml } from "@/lib/utils/sanitize";
import { T } from "./language";

export interface NormalizedSong {
  releaseId: string;
  trackId: string;
  title: string;
  artist: string;
  albumTitle: string;
  slug: string;
  releaseType: string;
  coverUrl: string;
  audioUrl: string;
  durationLabel: string;
  descriptionHtml: string;
  lyricsHtml: string;
  creditsText: string;
  spotifyUrl: string;
  appleUrl: string;
  youtubeUrl: string;
  accent: string;
  isDemo: boolean;
}

const FALLBACK_COVERS = [
  "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
  "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.13%20PM.jpeg",
];

const FALLBACK_AUDIOS = [
  "/audio/leymar-corazon-en-clave.wav",
  "/audio/leymar-tomate-tu-tiempo.wav",
];

const ACCENTS = ["#1ed760", "#fe2cfe", "#a855f7", "#06b6d4"];

const WAVEFORM_BARS = [
  38, 62, 48, 84, 70, 42, 92, 64, 52, 88, 96, 58, 45, 78, 90, 62, 49, 85, 73,
  95, 60, 44, 82, 68, 54, 91, 76, 48, 86, 63, 79, 50, 67, 42, 56, 38,
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function normalizeReleases(records: RecordData[]): NormalizedSong[] {
  const list: NormalizedSong[] = [];

  records.forEach((r, idx) => {
    const tracks = Array.isArray(r.tracks) ? (r.tracks as RecordData[]) : [];
    const firstTrack = tracks[0] || {};
    const cover =
      safeUrl(r.cover_url) || FALLBACK_COVERS[idx % FALLBACK_COVERS.length];
    const audio =
      safeUrl(firstTrack.audio_preview_url || r.audio_preview_url) ||
      FALLBACK_AUDIOS[idx % FALLBACK_AUDIOS.length];
    const title = str(firstTrack.title || r.title) || `Canción Oficial #${idx + 1}`;

    list.push({
      releaseId: str(r.id) || `release-${idx}`,
      trackId: str(firstTrack.id) || `track-${idx}`,
      title,
      artist: "Ley Mar · La Psicóloga de la Salsa",
      albumTitle: str(r.title) || title,
      slug: str(r.slug) || "corazon-en-clave",
      releaseType: (str(r.release_type) || "SINGLE").toUpperCase(),
      coverUrl: cover,
      audioUrl: audio,
      durationLabel: str(firstTrack.duration) || "0:24",
      descriptionHtml: str(r.description),
      lyricsHtml: str(firstTrack.lyrics),
      creditsText:
        str(firstTrack.credits_text) ||
        "Voz Principal & Composición: Ley Mar · SATY PRODUCTIONS LLC",
      spotifyUrl: safeUrl(r.spotify_url),
      appleUrl: safeUrl(r.apple_music_url),
      youtubeUrl: safeUrl(r.youtube_url),
      accent: idx % 2 === 0 ? "#fe2cfe" : "#1ed760",
      isDemo: Boolean(r.is_demo),
    });
  });

  return list;
}

/**
 * Brutal Spotify-Style Interactive Vinyl Player + Dual Floating-Disc Song Cards.
 * Used for both `music_release` ("Now Playing") and `music_grid` ("Discografía").
 */
export function SpotifyVinylShowcase({
  records,
  showDeck = true,
  initialSlug,
}: {
  records: RecordData[];
  showDeck?: boolean;
  initialSlug?: string;
}) {
  const songs = normalizeReleases(records);
  const initialIndex = initialSlug
    ? Math.max(
        0,
        songs.findIndex((s) => s.slug === initialSlug),
      )
    : 0;
  const [activeIdx, setActiveIdx] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(24);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [repeat, setRepeat] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const safeIdx = songs.length ? ((activeIdx % songs.length) + songs.length) % songs.length : 0;
  const current = songs[safeIdx];

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !current) return;
    el.volume = muted ? 0 : volume;
  }, [volume, muted, current]);

  const togglePlay = (targetIdx?: number) => {
    const el = audioRef.current;
    if (!el || !current) return;

    if (typeof targetIdx === "number" && targetIdx !== safeIdx) {
      setActiveIdx(targetIdx);
      setCurrentTime(0);
      setIsPlaying(true);
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => setIsPlaying(false));
        }
      }, 20);
      return;
    }

    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleNext = () => {
    const nextIdx = (safeIdx + 1) % songs.length;
    setActiveIdx(nextIdx);
    setCurrentTime(0);
    if (isPlaying) {
      setTimeout(() => {
        audioRef.current?.play().catch(() => setIsPlaying(false));
      }, 20);
    }
  };

  const handlePrev = () => {
    if (currentTime > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const prevIdx = (safeIdx - 1 + songs.length) % songs.length;
    setActiveIdx(prevIdx);
    setCurrentTime(0);
    if (isPlaying) {
      setTimeout(() => {
        audioRef.current?.play().catch(() => setIsPlaying(false));
      }, 20);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const nextTime = ratio * duration;
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  if (!songs.length || !current) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const isLiked = Boolean(likedIds[current.releaseId]);

  return (
    <div
      className={`sp-vinyl-showcase ${isPlaying ? "is-playing" : "is-paused"}`}
      style={{ "--sp-accent": current.accent } as CSSProperties}
    >
      {/* Hidden Real HTML5 Audio Engine */}
      <audio
        ref={audioRef}
        src={current.audioUrl}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          if (repeat && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => {});
          } else if (songs.length > 1) {
            handleNext();
          } else {
            setIsPlaying(false);
            setCurrentTime(0);
          }
        }}
      />

      {/* 1. MAIN SPOTIFY-STYLE ACTIVE VINYL DECK */}
      {showDeck && (
      <div className="sp-player-deck">
        <div className="sp-deck-ambient" aria-hidden="true" />

        <div className="sp-deck-grid">
          {/* Left: Song Cover Art + Floating & Spinning 3D Vinyl Record */}
          <div className="sp-cover-vinyl-stage" onClick={() => togglePlay()}>
            {/* Tonearm / Needle */}
            <div
              className={`sp-tonearm ${isPlaying ? "is-engaged" : ""}`}
              aria-hidden="true"
            >
              <span className="tonearm-pivot" />
              <span className="tonearm-rod" />
              <span className="tonearm-head" />
            </div>

            {/* Floating 3D Vinyl Record emerging from the song image */}
            <div className="sp-floating-vinyl-wrap" aria-hidden="true">
              <div
                className={`sp-floating-vinyl-disc ${
                  isPlaying ? "spinning" : "levitating"
                }`}
              >
                <div className="sp-vinyl-grooves" />
                <div className="sp-vinyl-sheen" />
                <div className="sp-vinyl-center-label">
                  <Image
                    src={current.coverUrl}
                    alt=""
                    fill
                    sizes="96px"
                    className="sp-vinyl-label-img"
                  />
                  <span className="sp-vinyl-spindle-hole" />
                </div>
              </div>
            </div>

            {/* Song Sleeve Image */}
            <div className="sp-sleeve-box">
              <Image
                src={current.coverUrl}
                alt={current.title}
                fill
                priority
                unoptimized
                sizes="(max-width: 768px) 240px, 280px"
                className="sp-sleeve-photo"
              />
              <div className="sp-sleeve-overlay" />

              <span className="sp-live-pill">
                <span className="sp-green-dot" />
                <span>{isPlaying ? " SONANDO AHORA" : " LISTO PARA SONAR"}</span>
              </span>

              <button
                type="button"
                aria-label={isPlaying ? "Pausar canción" : "Reproducir canción"}
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                className="sp-sleeve-play-fab"
              >
                {isPlaying ? (
                  <Pause size={22} fill="currentColor" />
                ) : (
                  <Play size={22} fill="currentColor" className="play-offset" />
                )}
              </button>

              {/* Live Dancing Equalizer Overlay */}
              <div className="sp-sleeve-eq" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>

          {/* Right: Spotify Player Interface */}
          <div className="sp-controls-col">
            <div className="sp-top-meta">
              <span className="sp-verified-badge">
                <Sparkles size={12} />
                <span>ARTISTA OFICIAL · LEYMAR MUSIC</span>
              </span>
              <span className="sp-track-counter">
                TRACK 0{safeIdx + 1} / 0{songs.length}
              </span>
            </div>

            <div className="sp-title-row">
              <div>
                <h3 className="sp-song-title">{current.title}</h3>
                <p className="sp-song-artist">{current.artist}</p>
              </div>
              <button
                type="button"
                aria-label="Me gusta"
                onClick={() =>
                  setLikedIds((prev) => ({
                    ...prev,
                    [current.releaseId]: !prev[current.releaseId],
                  }))
                }
                className={`sp-heart-btn ${isLiked ? "is-liked" : ""}`}
              >
                <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
              </button>
            </div>

            {/* Interactive Waveform + Scrubber Bar */}
            <div className="sp-waveform-scrubber" onClick={handleSeek}>
              <div className="sp-waveform-bars" aria-hidden="true">
                {WAVEFORM_BARS.map((h, i) => {
                  const barPct = ((i + 1) / WAVEFORM_BARS.length) * 100;
                  const active = barPct <= progressPct;
                  return (
                    <span
                      key={i}
                      className={`sp-wave-bar ${active ? "is-played" : ""} ${
                        isPlaying ? "is-dancing" : ""
                      }`}
                      style={
                        {
                          "--bar-h": `${h}%`,
                          animationDelay: `${(i % 7) * 0.11}s`,
                        } as CSSProperties
                      }
                    />
                  );
                })}
              </div>

              <div className="sp-progress-rail">
                <div
                  className="sp-progress-fill"
                  style={{ width: `${progressPct}%` }}
                >
                  <span className="sp-progress-knob" />
                </div>
              </div>

              <div className="sp-time-row">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Main Transport Controls (Spotify Style) */}
            <div className="sp-transport-bar">
              <div className="sp-transport-left">
                <button
                  type="button"
                  onClick={() => handleNext()}
                  className="sp-icon-btn"
                  title="Aleatorio"
                  aria-label="Cambiar pista"
                >
                  <Shuffle size={16} />
                </button>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="sp-icon-btn"
                  aria-label="Canción anterior"
                >
                  <SkipBack size={20} fill="currentColor" />
                </button>
                <button
                  type="button"
                  onClick={() => togglePlay()}
                  className="sp-main-play-btn"
                  aria-label={isPlaying ? "Pausar" : "Reproducir"}
                >
                  {isPlaying ? (
                    <Pause size={24} fill="currentColor" />
                  ) : (
                    <Play size={24} fill="currentColor" className="play-offset" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="sp-icon-btn"
                  aria-label="Siguiente canción"
                >
                  <SkipForward size={20} fill="currentColor" />
                </button>
                <button
                  type="button"
                  onClick={() => setRepeat((r) => !r)}
                  className={`sp-icon-btn ${repeat ? "is-active" : ""}`}
                  title="Repetir canción"
                  aria-label="Repetir"
                >
                  <Repeat size={16} />
                </button>
              </div>

              {/* Volume & Lyrics Drawer Trigger */}
              <div className="sp-transport-right">
                <div className="sp-volume-box">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="sp-icon-btn"
                    aria-label={muted ? "Activar sonido" : "Silenciar"}
                  >
                    {muted || volume === 0 ? (
                      <VolumeX size={17} />
                    ) : (
                      <Volume2 size={17} />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setMuted(false);
                      setVolume(Number(e.target.value));
                    }}
                    aria-label="Volumen"
                    className="sp-volume-slider"
                  />
                </div>

                {(current.lyricsHtml || current.creditsText) && (
                  <button
                    type="button"
                    onClick={() => setShowLyrics((s) => !s)}
                    className={`sp-lyrics-pill ${showLyrics ? "is-open" : ""}`}
                  >
                    <Music2 size={13} />
                    <span>
                      <T text="Letra & Créditos" />
                    </span>
                    <ChevronDown
                      size={14}
                      className={`sp-chev ${showLyrics ? "rotated" : ""}`}
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Expandable Lyrics & Credits Drawer (120fps CSS Grid) */}
            <div className={`sp-lyrics-drawer ${showLyrics ? "is-open" : ""}`}>
              <div className="sp-lyrics-drawer-inner">
                <div className="sp-lyrics-card">
                  {current.lyricsHtml && (
                    <div
                      className="rich-text sp-lyrics-text"
                      dangerouslySetInnerHTML={{
                        __html: cleanHtml(current.lyricsHtml),
                      }}
                    />
                  )}
                  {current.creditsText && (
                    <p className="sp-credits-line">{current.creditsText}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 2. DUAL SONG CARDS WITH FLOATING VINYL DISC ON EACH IMAGE */}
      {songs.length > 0 && (
        <div className="sp-cards-grid">
          {songs.map((song, idx) => {
            const active = idx === safeIdx;
            const songPlaying = active && isPlaying;
            return (
              <article
                key={song.releaseId}
                onClick={() => togglePlay(idx)}
                className={`sp-song-card ${active ? "is-selected" : ""} ${
                  songPlaying ? "is-playing-card" : ""
                }`}
              >
                {/* Song Image + Floating Vinyl Disc */}
                <div className="sp-card-visual">
                  <div className="sp-card-floating-vinyl" aria-hidden="true">
                    <div
                      className={`sp-card-vinyl-disc ${
                        songPlaying ? "spinning" : "floating"
                      }`}
                    >
                      <div className="sp-vinyl-grooves" />
                      <div className="sp-card-vinyl-label">
                        <Image
                          src={song.coverUrl}
                          alt=""
                          fill
                          unoptimized
                          sizes="54px"
                          className="sp-vinyl-label-img"
                        />
                        <span className="sp-vinyl-spindle-hole" />
                      </div>
                    </div>
                  </div>

                  <div className="sp-card-cover">
                    <Image
                      src={song.coverUrl}
                      alt={song.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 110px, 130px"
                      className="sp-card-cover-img"
                    />
                    <div className="sp-card-cover-shade" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePlay(idx);
                      }}
                      aria-label={
                        songPlaying ? `Pausar ${song.title}` : `Reproducir ${song.title}`
                      }
                      className="sp-card-play-btn"
                    >
                      {songPlaying ? (
                        <Pause size={18} fill="currentColor" />
                      ) : (
                        <Play size={18} fill="currentColor" className="play-offset" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Song Card Details */}
                <div className="sp-card-info">
                  <div className="sp-card-top-tags">
                    <span className="sp-card-badge">
                      <Disc3 size={11} className={songPlaying ? "spin-slow" : ""} />
                      <span>
                        0{idx + 1} · {song.releaseType}
                      </span>
                    </span>
                    <span className="sp-card-duration">{song.durationLabel}</span>
                  </div>

                  <h4 className="sp-card-title">{song.title}</h4>
                  <p className="sp-card-artist">{song.artist}</p>

                  <div className="sp-card-bottom">
                    <span className="sp-card-status">
                      {songPlaying ? (
                        <>
                          <span className="sp-mini-eq" aria-hidden="true">
                            <i />
                            <i />
                            <i />
                          </span>
                          <span>Reproduciendo ahora</span>
                        </>
                      ) : (
                        <span>Toca para reproducir</span>
                      )}
                    </span>

                    <Link
                      href={`/musica/${song.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="sp-card-detail-link"
                    >
                      <span>Ficha</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
