"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  Play,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Film,
  Camera,
  ExternalLink,
  Grid,
  LayoutGrid,
  GalleryHorizontalEnd,
  Star,
} from "lucide-react";
import { T } from "@/components/site/language";
import { Embed, embedUrl } from "@/components/site/embed";
import { str, safeUrl } from "@/lib/utils";
import { cleanHtml } from "@/lib/utils/sanitize";
import type { RecordData } from "@/types/cms";

function extractYoutubeId(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (u.hostname === "youtu.be") {
      const id = u.pathname.slice(1);
      return /^[\w-]{11}$/.test(id) ? id : null;
    }
    if (
      ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com"].includes(
        u.hostname
      )
    ) {
      const v = u.searchParams.get("v");
      if (v && /^[\w-]{11}$/.test(v)) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      const last = parts[parts.length - 1];
      if (last && /^[\w-]{11}$/.test(last)) return last;
    }
  } catch {
    // ignore invalid URL
  }
  return null;
}

export interface GalleryPhotoCard {
  id: string;
  url: string;
  title: string;
  alt: string;
  caption: string;
  albumId: string;
  albumTitle: string;
  albumSlug: string;
  albumDesc: string;
  isDemo: boolean;
  index: number;
}

export function GalleryShowcase({
  galleries,
  emptyText = "Las próximas imágenes aparecerán aquí.",
  singleAlbumMode = false,
}: {
  galleries: RecordData[];
  emptyText?: string;
  singleAlbumMode?: boolean;
}) {
  const [activeAlbum, setActiveAlbum] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"carousel" | "compact" | "standard">(
    "carousel"
  );
  const [currentSlide, setCurrentSlide] = useState(0);
  const [expandedGrid, setExpandedGrid] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const thumbsRef = useRef<HTMLDivElement | null>(null);

  // Switch default to compact mosaic on wide desktop if preferred, but keep carousel default on mobile/touch
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth > 960) {
      setViewMode("compact");
    }
  }, []);

  // Build ordered list of photo cards from galleries and their items
  const allCards: GalleryPhotoCard[] = [];
  let globalIdx = 1;

  for (const g of galleries || []) {
    const items = (g.items as RecordData[]) || [];
    const albumId = str(g.id);
    const albumTitle = str(g.title) || "Galería Oficial";
    const albumSlug = str(g.slug) || "galeria-demo";
    const albumDesc = str(g.description);
    const isDemo = Boolean(g.is_demo);

    if (items.length > 0) {
      items.forEach((item, idx) => {
        const itemUrl = safeUrl(item.url);
        if (!itemUrl) return;
        allCards.push({
          id: `${albumId}-item-${idx}`,
          url: itemUrl,
          title: str(item.caption) || albumTitle,
          alt: str(item.alt_text || item.caption || albumTitle),
          caption: str(item.caption),
          albumId,
          albumTitle,
          albumSlug,
          albumDesc,
          isDemo: false,
          index: globalIdx++,
        });
      });
    } else {
      const cover = safeUrl(g.cover_url);
      if (cover) {
        allCards.push({
          id: `${albumId}-cover`,
          url: cover,
          title: albumTitle,
          alt: albumTitle,
          caption: albumDesc.replace(/<[^>]*>/g, "").trim(),
          albumId,
          albumTitle,
          albumSlug,
          albumDesc,
          isDemo,
          index: globalIdx++,
        });
      }
    }
  }

  const filteredCards =
    activeAlbum === "all"
      ? allCards
      : allCards.filter((c) => c.albumId === activeAlbum);

  const safeSlide = filteredCards.length
    ? ((currentSlide % filteredCards.length) + filteredCards.length) %
      filteredCards.length
    : 0;
  const activeSlideCard = filteredCards[safeSlide];

  const goSlide = (next: number) => {
    if (!filteredCards.length) return;
    const normalized =
      ((next % filteredCards.length) + filteredCards.length) %
      filteredCards.length;
    setCurrentSlide(normalized);
    if (thumbsRef.current) {
      const thumbEl = thumbsRef.current.children[normalized] as
        | HTMLElement
        | undefined;
      if (thumbEl) {
        thumbEl.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
      }
    }
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredCards.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredCards.length) % filteredCards.length
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, filteredCards.length]);

  if (!allCards.length) {
    return <p className="empty-state">{emptyText}</p>;
  }

  const activeLightboxCard =
    lightboxIndex !== null ? filteredCards[lightboxIndex] : null;

  const initialLimit = viewMode === "compact" ? 6 : 4;
  const visibleGridCards = expandedGrid
    ? filteredCards
    : filteredCards.slice(0, initialLimit);
  const hasMoreGrid = filteredCards.length > initialLimit;

  return (
    <div className="showcase-wrapper">
      {/* Top Organization & Filter Bar */}
      <div className="showcase-toolbar">
        <div className="showcase-filter-group">
          {!singleAlbumMode && galleries.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveAlbum("all");
                  setCurrentSlide(0);
                }}
                className={`showcase-filter-pill ${
                  activeAlbum === "all" ? "active" : ""
                }`}
              >
                <Camera size={14} />
                <span>
                  <T text="Todas" /> ({allCards.length})
                </span>
              </button>
              {galleries.map((g) => (
                <button
                  key={str(g.id)}
                  type="button"
                  onClick={() => {
                    setActiveAlbum(str(g.id));
                    setCurrentSlide(0);
                  }}
                  className={`showcase-filter-pill ${
                    activeAlbum === str(g.id) ? "active" : ""
                  }`}
                >
                  <span>{str(g.title)}</span>
                </button>
              ))}
            </>
          ) : (
            <div className="showcase-status-tag">
              <span className="showcase-live-dot" />
              <Camera size={14} />
              <span>
                {filteredCards.length}{" "}
                {filteredCards.length === 1 ? (
                  <T text="FOTOGRAFÍA OFICIAL" />
                ) : (
                  <T text="FOTOGRAFÍAS OFICIALES" />
                )}
              </span>
            </div>
          )}
        </div>

        <div className="showcase-view-controls">
          <button
            type="button"
            onClick={() => setViewMode("carousel")}
            className={`showcase-layout-btn ${
              viewMode === "carousel" ? "active" : ""
            }`}
            title="Vista Carrusel Dinámico (sin bajar)"
          >
            <GalleryHorizontalEnd size={15} />
            <span>Carrusel</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("compact")}
            className={`showcase-layout-btn ${
              viewMode === "compact" ? "active" : ""
            }`}
            title="Vista mosaico compacto"
          >
            <LayoutGrid size={15} />
            <span>Mosaico</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("standard")}
            className={`showcase-layout-btn ${
              viewMode === "standard" ? "active" : ""
            }`}
            title="Vista editorial"
          >
            <Grid size={15} />
            <span>Editorial</span>
          </button>
        </div>
      </div>

      {/* MODE 1: DYNAMIC INTERACTIVE SWIPE CAROUSEL + THUMBNAIL STRIP (Zero Endless Vertical Scroll!) */}
      {viewMode === "carousel" && activeSlideCard && (
        <div
          className="showcase-carousel-deck"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = touchStartX.current - e.changedTouches[0].clientX;
            if (Math.abs(delta) > 40) {
              goSlide(delta > 0 ? safeSlide + 1 : safeSlide - 1);
            }
            touchStartX.current = null;
          }}
        >
          <div className="showcase-carousel-stage">
            {activeSlideCard.url ? (
              <div
                className="showcase-carousel-img-wrap"
                onClick={() => setLightboxIndex(safeSlide)}
              >
                <Image
                  key={activeSlideCard.id}
                  src={activeSlideCard.url}
                  alt={activeSlideCard.alt}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 768px) 94vw, 720px"
                  className="showcase-carousel-img"
                />
                <div className="showcase-carousel-gradient" />
              </div>
            ) : (
              <div className="showcase-photo-placeholder">
                <Camera size={42} strokeWidth={1.2} />
                <span>LEYMAR · GALERÍA</span>
              </div>
            )}

            {/* Top Floating Badges */}
            <div className="showcase-carousel-top-bar">
              <span className="showcase-index-badge">
                FOTO {String(safeSlide + 1).padStart(2, "0")} /{" "}
                {String(filteredCards.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                className="showcase-zoom-btn"
                onClick={() => setLightboxIndex(safeSlide)}
                aria-label="Pantalla completa"
              >
                <Maximize2 size={14} />
                <span>Ampliar</span>
              </button>
            </div>

            {/* Left / Right Floating Navigation Arrows */}
            {filteredCards.length > 1 && (
              <>
                <button
                  type="button"
                  className="showcase-carousel-arrow prev"
                  onClick={() => goSlide(safeSlide - 1)}
                  aria-label="Foto anterior"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  className="showcase-carousel-arrow next"
                  onClick={() => goSlide(safeSlide + 1)}
                  aria-label="Siguiente foto"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            {/* Bottom Overlay Info inside Stage */}
            <div className="showcase-carousel-caption-overlay">
              <div className="showcase-carousel-caption-text">
                <span className="showcase-album-chip">
                  <Sparkles size={11} />
                  {activeSlideCard.albumTitle}
                </span>
                <h3>{activeSlideCard.title}</h3>
              </div>
              {!singleAlbumMode && (
                <Link
                  href={`/galeria/${activeSlideCard.albumSlug}`}
                  className="showcase-carousel-album-btn"
                >
                  <span>Álbum</span>
                  <ChevronRight size={14} />
                </Link>
              )}
            </div>
          </div>

          {/* Horizontal Touch-Scrollable Thumbnail Strip */}
          {filteredCards.length > 1 && (
            <div className="showcase-thumbs-strip" ref={thumbsRef}>
              {filteredCards.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => goSlide(idx)}
                  className={`showcase-thumb-item ${
                    idx === safeSlide ? "is-active" : ""
                  }`}
                  aria-label={`Ver foto ${idx + 1}: ${c.title}`}
                >
                  {c.url ? (
                    <Image
                      src={c.url}
                      alt={c.alt}
                      fill
                      unoptimized
                      sizes="68px"
                      className="showcase-thumb-img"
                    />
                  ) : (
                    <Camera size={16} />
                  )}
                  <span className="showcase-thumb-num">{idx + 1}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE 2 & 3: COMPACT MOSAIC / EDITORIAL GRID WITH COLLAPSIBLE EXPAND */}
      {viewMode !== "carousel" && (
        <>
          <div
            className={`showcase-cards-grid ${
              viewMode === "compact" ? "grid-compact" : "grid-standard"
            }`}
          >
            {visibleGridCards.map((card, idx) => (
              <article
                key={card.id}
                className="showcase-photo-card"
                style={{ animationDelay: `${Math.min(idx * 50, 300)}ms` }}
              >
                <div
                  className="showcase-photo-stage"
                  onClick={() => card.url && setLightboxIndex(idx)}
                >
                  {card.url ? (
                    <>
                      <Image
                        src={card.url}
                        alt={card.alt}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 46vw, (max-width: 1024px) 32vw, 24vw"
                        className="showcase-photo-img"
                      />
                      <div className="showcase-photo-overlay">
                        <span className="showcase-index-badge">
                          #{String(card.index).padStart(2, "0")}
                        </span>
                        <button
                          type="button"
                          className="showcase-zoom-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxIndex(idx);
                          }}
                          aria-label="Ampliar fotografía"
                        >
                          <Maximize2 size={15} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="showcase-photo-placeholder">
                      <Camera size={36} strokeWidth={1.2} />
                      <span>LEYMAR</span>
                    </div>
                  )}
                </div>

                <div className="showcase-photo-body">
                  <h3 className="showcase-photo-title">{card.title}</h3>
                  <div className="showcase-photo-footer">
                    {card.url ? (
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="showcase-action-link"
                      >
                        <Maximize2 size={12} />
                        <span>
                          <T text="Ampliar" />
                        </span>
                      </button>
                    ) : null}

                    {!singleAlbumMode && (
                      <Link
                        href={`/galeria/${card.albumSlug}`}
                        className="showcase-album-link"
                      >
                        <span>
                          <T text="Abrir álbum" />
                        </span>
                        <ChevronRight size={13} />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {hasMoreGrid && (
            <div className="showcase-expand-bar">
              <button
                type="button"
                onClick={() => setExpandedGrid((v) => !v)}
                className="showcase-expand-toggle-btn"
              >
                {expandedGrid ? (
                  <>
                    <ChevronUp size={16} />
                    <span>Minimizar galería</span>
                  </>
                ) : (
                  <>
                    <ChevronDown size={16} />
                    <span>
                      Ver las {filteredCards.length} fotografías (
                      +{filteredCards.length - initialLimit} más)
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* Interactive Lightbox Modal */}
      {activeLightboxCard && (
        <div
          className="showcase-lightbox-backdrop"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="showcase-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="showcase-lightbox-close"
              onClick={() => setLightboxIndex(null)}
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>

            {filteredCards.length > 1 && (
              <>
                <button
                  type="button"
                  className="showcase-lightbox-nav prev"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex! - 1 + filteredCards.length) %
                        filteredCards.length
                    )
                  }
                  aria-label="Anterior"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  type="button"
                  className="showcase-lightbox-nav next"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex! + 1) % filteredCards.length
                    )
                  }
                  aria-label="Siguiente"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}

            <div className="showcase-lightbox-image-box">
              <Image
                src={activeLightboxCard.url}
                alt={activeLightboxCard.alt}
                width={1400}
                height={1600}
                unoptimized
                className="showcase-lightbox-img"
              />
            </div>

            <div className="showcase-lightbox-caption-bar">
              <div>
                <span className="showcase-album-chip">
                  {activeLightboxCard.albumTitle} · #{activeLightboxCard.index}{" "}
                  de {filteredCards.length}
                </span>
                <h4>{activeLightboxCard.title}</h4>
              </div>
              <a
                href={activeLightboxCard.url}
                target="_blank"
                rel="noopener noreferrer"
                className="showcase-action-link"
              >
                <ExternalLink size={14} />
                <span>
                  <T text="Abrir original" />
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function VideoShowcase({
  videos,
  fallbackVideoUrl,
  fallbackPosterUrl,
  fallbackBody,
  emptyText = "Los próximos videos oficiales aparecerán aquí.",
}: {
  videos: RecordData[];
  fallbackVideoUrl?: string;
  fallbackPosterUrl?: string;
  fallbackBody?: string;
  emptyText?: string;
}) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [filter, setFilter] = useState<"all" | "featured">("all");

  const items: RecordData[] =
    videos && videos.length > 0
      ? videos
      : fallbackVideoUrl
        ? [
            {
              id: "fallback-video",
              title: "Video Oficial · LEYMAR",
              platform: "file",
              video_url: fallbackVideoUrl,
              thumbnail_url: fallbackPosterUrl || "",
              description: fallbackBody || "",
              featured: true,
            },
          ]
        : [];

  const hasFeatured = items.some((v) => Boolean(v.featured));
  const filtered =
    filter === "featured" ? items.filter((v) => Boolean(v.featured)) : items;

  if (!items.length) {
    return <p className="empty-state">{emptyText}</p>;
  }

  const safeVidIdx = filtered.length
    ? ((activeVideoIdx % filtered.length) + filtered.length) % filtered.length
    : 0;

  return (
    <div className="showcase-wrapper">
      {/* Top Organization Bar + Quick Video Switcher Pills */}
      <div className="showcase-toolbar">
        <div className="showcase-filter-group">
          <div className="showcase-status-tag">
            <span className="showcase-live-dot" />
            <Film size={14} />
            <span>
              {items.length}{" "}
              {items.length === 1 ? (
                <T text="PRODUCCIÓN AUDIOVISUAL" />
              ) : (
                <T text="PRODUCCIONES AUDIOVISUALES" />
              )}
            </span>
          </div>

          {filtered.length > 1 &&
            filtered.map((v, idx) => (
              <button
                key={str(v.id) || idx}
                type="button"
                onClick={() => setActiveVideoIdx(idx)}
                className={`showcase-filter-pill ${
                  safeVidIdx === idx ? "active" : ""
                }`}
              >
                <Play size={11} fill="currentColor" />
                <span>
                  0{idx + 1} · {str(v.title).split(":")[0]}
                </span>
              </button>
            ))}

          {hasFeatured && items.length > 2 && (
            <button
              type="button"
              onClick={() =>
                setFilter((f) => (f === "all" ? "featured" : "all"))
              }
              className={`showcase-filter-pill ${
                filter === "featured" ? "active" : ""
              }`}
            >
              <Star size={13} />
              <T text="Destacados" />
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Snap Video Deck on Mobile / Grid on Desktop */}
      <div className="showcase-video-grid showcase-video-snap-deck">
        {filtered.map((v, idx) => {
          const id = str(v.id) || `video-${idx}`;
          const title = str(v.title) || "Video Oficial";
          const rawUrl = safeUrl(v.embed_url || v.video_url);
          const isDirectFile =
            v.platform === "file" ||
            /\.(mp4|webm|ogg|mov)(\?|$)/i.test(rawUrl) ||
            rawUrl.includes("/storage/v1/object/public/videos/");
          const ytId = !isDirectFile ? extractYoutubeId(rawUrl) : null;
          const validEmbed = !isDirectFile ? embedUrl(rawUrl) : "";
          const thumbUrl =
            safeUrl(v.thumbnail_url) ||
            (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : "");
          const isPlaying = playingId === id;
          const isSelectedMobile = idx === safeVidIdx;
          const platformBadge = isDirectFile
            ? "VIDEO HD"
            : ytId || v.platform === "youtube"
              ? "YOUTUBE"
              : v.platform === "vimeo"
                ? "VIMEO"
                : "OFICIAL";

          return (
            <article
              key={id}
              className={`showcase-video-card ${
                v.featured ? "is-featured" : ""
              } ${isSelectedMobile ? "is-active-mobile-video" : "is-inactive-mobile-video"}`}
              style={{ animationDelay: `${Math.min(idx * 90, 450)}ms` }}
            >
              {/* 16:9 Cinema Stage */}
              <div className="showcase-video-stage">
                {rawUrl ? (
                  isDirectFile ? (
                    <video
                      controls
                      preload="metadata"
                      poster={thumbUrl || undefined}
                      src={rawUrl}
                      className="showcase-video-player"
                    />
                  ) : isPlaying || !thumbUrl ? (
                    <div className="showcase-embed-container">
                      <Embed url={rawUrl} title={title} />
                    </div>
                  ) : (
                    <div
                      className="showcase-video-poster"
                      onClick={() => setPlayingId(id)}
                    >
                      <Image
                        src={thumbUrl}
                        alt={title}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 92vw, 45vw"
                        className="showcase-video-poster-img"
                      />
                      <div className="showcase-video-poster-overlay">
                        <span className="showcase-platform-pill">
                          {platformBadge}
                        </span>
                        <button
                          type="button"
                          className="showcase-play-trigger"
                          aria-label={`Reproducir ${title}`}
                        >
                          <Play size={26} fill="currentColor" />
                        </button>
                        <span className="showcase-play-hint">
                          <T text="Haz clic para reproducir" />
                        </span>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="showcase-video-empty-stage">
                    {thumbUrl && (
                      <Image
                        src={thumbUrl}
                        alt={title}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 92vw, 45vw"
                        className="showcase-video-poster-img"
                      />
                    )}
                    <div className="showcase-empty-stage-inner">
                      <div className="showcase-pulse-ring">
                        <Film size={28} />
                      </div>
                      <span className="showcase-upcoming-tag">
                        <T text="ESTRENO AUDIOVISUAL" />
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="showcase-video-body">
                <div className="showcase-video-meta">
                  <span className="showcase-video-badge">
                    <Sparkles size={11} />
                    {platformBadge} · 0{idx + 1}/{filtered.length}
                  </span>
                  {Boolean(v.featured) && (
                    <span className="showcase-featured-chip">
                      <Star size={11} fill="currentColor" />
                      <T text="DESTACADO" />
                    </span>
                  )}
                </div>

                <h3 className="showcase-video-title">{title}</h3>

                {Boolean(v.description) && (
                  <div
                    className="showcase-video-desc rich-text"
                    dangerouslySetInnerHTML={{
                      __html: cleanHtml(str(v.description)),
                    }}
                  />
                )}

                <div className="showcase-video-footer">
                  {filtered.length > 1 && (
                    <div className="mobile-video-Quick-nav">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveVideoIdx(
                            (idx - 1 + filtered.length) % filtered.length
                          )
                        }
                        className="showcase-action-link"
                      >
                        <ChevronLeft size={14} />
                        <span>Anterior</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveVideoIdx((idx + 1) % filtered.length)
                        }
                        className="showcase-action-link"
                      >
                        <span>Siguiente video</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}

                  {rawUrl && (
                    <a
                      href={rawUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="showcase-album-link"
                    >
                      <span>
                        <T text="Pantalla completa" />
                      </span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
