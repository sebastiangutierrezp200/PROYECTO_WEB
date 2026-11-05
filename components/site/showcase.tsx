"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Play,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Film,
  Camera,
  ExternalLink,
  Grid,
  LayoutGrid,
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
  const [columns, setColumns] = useState<"standard" | "compact">("standard");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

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

  const filteredCards =
    activeAlbum === "all"
      ? allCards
      : allCards.filter((c) => c.albumId === activeAlbum);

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

  return (
    <div className="showcase-wrapper">
      {/* Top Organization & Filter Bar */}
      <div className="showcase-toolbar">
        <div className="showcase-filter-group">
          {!singleAlbumMode && galleries.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => setActiveAlbum("all")}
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
                  onClick={() => setActiveAlbum(str(g.id))}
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
            onClick={() => setColumns("standard")}
            className={`showcase-layout-btn ${
              columns === "standard" ? "active" : ""
            }`}
            title="Vista editorial"
          >
            <Grid size={15} />
            <span>Editorial</span>
          </button>
          <button
            type="button"
            onClick={() => setColumns("compact")}
            className={`showcase-layout-btn ${
              columns === "compact" ? "active" : ""
            }`}
            title="Vista mosaico compacto"
          >
            <LayoutGrid size={15} />
            <span>Mosaico</span>
          </button>
        </div>
      </div>

      {/* Organized Multi-Card Grid */}
      <div
        className={`showcase-cards-grid ${
          columns === "compact" ? "grid-compact" : "grid-standard"
        }`}
      >
        {filteredCards.map((card, idx) => (
          <article
            key={card.id}
            className="showcase-photo-card"
            style={{ animationDelay: `${Math.min(idx * 70, 450)}ms` }}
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
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 32vw"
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
                      <Maximize2 size={16} />
                      <span>
                        <T text="Ampliar" />
                      </span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="showcase-photo-placeholder">
                  <Camera size={42} strokeWidth={1.2} />
                  <span>LEYMAR · GALERÍA</span>
                </div>
              )}
            </div>

            <div className="showcase-photo-body">
              <div className="showcase-photo-meta">
                <span className="showcase-album-chip">
                  <Sparkles size={11} />
                  {card.albumTitle}
                </span>
                {card.isDemo && (
                  <span className="demo-tag">
                    <T text="DEMO" />
                  </span>
                )}
              </div>

              <h3 className="showcase-photo-title">{card.title}</h3>

              {card.caption && card.caption !== card.title && (
                <p className="showcase-photo-caption">{card.caption}</p>
              )}

              <div className="showcase-photo-footer">
                {card.url ? (
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="showcase-action-link"
                  >
                    <Maximize2 size={13} />
                    <span>
                      <T text="Ver foto completa" />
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
                    <ChevronRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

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

  return (
    <div className="showcase-wrapper">
      {/* Top Organization Bar */}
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

          {hasFeatured && items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`showcase-filter-pill ${
                  filter === "all" ? "active" : ""
                }`}
              >
                <T text="Todos" />
              </button>
              <button
                type="button"
                onClick={() => setFilter("featured")}
                className={`showcase-filter-pill ${
                  filter === "featured" ? "active" : ""
                }`}
              >
                <Star size={13} />
                <T text="Destacados" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Multi-Card Video Grid */}
      <div className="showcase-video-grid">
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
              }`}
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
                    {platformBadge}
                  </span>
                  {Boolean(v.featured) && (
                    <span className="showcase-featured-chip">
                      <Star size={11} fill="currentColor" />
                      <T text="DESTACADO" />
                    </span>
                  )}
                  {Boolean(v.is_demo) && (
                    <span className="demo-tag">
                      <T text="DEMOSTRACIÓN EDITABLE" />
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
                  {rawUrl && !isDirectFile && validEmbed && !isPlaying && (
                    <button
                      type="button"
                      onClick={() => setPlayingId(id)}
                      className="showcase-action-link"
                    >
                      <Play size={13} fill="currentColor" />
                      <span>
                        <T text="Reproducir video" />
                      </span>
                    </button>
                  )}

                  {rawUrl && (
                    <a
                      href={rawUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="showcase-album-link"
                    >
                      <span>
                        <T text="Abrir enlace directo" />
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
