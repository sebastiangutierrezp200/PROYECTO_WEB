"use client";

import { useEffect, useRef, useState } from "react";
import { Disc3, Music2, Sparkles, Volume2 } from "lucide-react";

export function FloatingVinylBackground({
  interactive = true,
  variant = "hero",
}: {
  interactive?: boolean;
  variant?: "hero" | "global";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isSpinningFast, setIsSpinningFast] = useState(false);

  useEffect(() => {
    if (!interactive) return;

    let rafId: number;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handlePointerMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      // Normalized between -1 and 1
      const normX = (e.clientX / innerWidth - 0.5) * 2;
      const normY = (e.clientY / innerHeight - 0.5) * 2;
      targetX = normX * 18; // Max 18 deg tilt
      targetY = -normY * 18;
    };

    const animate = () => {
      // Damped spring interpolation
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;
      setTilt({ x: currentX, y: currentY });
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handlePointerMove);
      cancelAnimationFrame(rafId);
    };
  }, [interactive]);

  return (
    <div
      ref={containerRef}
      className={`floating-vinyl-stage variant-${variant} ${
        isHovered ? "is-hovered" : ""
      }`}
      aria-hidden="true"
    >
      {/* Ambient Radial Aura / Glow */}
      <div className="vinyl-ambient-aura" />

      {/* Floating 3D Rig */}
      <div
        className="vinyl-3d-rig"
        style={{
          transform: `perspective(1100px) rotateX(${tilt.y + 12}deg) rotateY(${
            tilt.x - 16
          }deg) translateZ(0)`,
        }}
      >
        {/* Pulsing Acoustic Rings (Sound Waves) */}
        <div className="vinyl-sound-waves">
          <span className="wave-ring wave-1" />
          <span className="wave-ring wave-2" />
          <span className="wave-ring wave-3" />
        </div>

        {/* Floating Musical Particles */}
        <div className="vinyl-particles">
          <span className="m-particle p-1">♪</span>
          <span className="m-particle p-2">♫</span>
          <span className="m-particle p-3">✦</span>
          <span className="m-particle p-4">♩</span>
          <span className="m-particle p-5">★</span>
        </div>

        {/* The Realistic Vinyl Disc */}
        <div
          className={`vinyl-disc ${isSpinningFast ? "spin-turbo" : ""}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={() => {
            setIsSpinningFast((prev) => !prev);
          }}
          title="Disco de vinilo oficial de Leymar · Clic para acelerar el giro"
        >
          {/* Obsidian Disc Outer Edge */}
          <div className="vinyl-outer-rim" />

          {/* Anisotropic Light Sheen / Grooves */}
          <div className="vinyl-sheen-sheen" />
          <div className="vinyl-groove-concentric-1" />
          <div className="vinyl-groove-concentric-2" />
          <div className="vinyl-groove-concentric-3" />
          <div className="vinyl-runout-groove" />

          {/* Center Paper Label */}
          <div className="vinyl-center-label">
            <div className="label-inner-ring">
              <div className="label-artist-header">
                <span className="label-brand-name">LEYMAR</span>
                <span className="label-genre-pill">SALSA OFICIAL</span>
              </div>

              <div className="label-center-core">
                <div className="label-spindle-hole" />
                <span className="label-speed-badge">33⅓ RPM</span>
              </div>

              <div className="label-footer-info">
                <span className="label-tagline">LA PSICÓLOGA DE LA SALSA</span>
                <span className="label-side-indicator">SIDE A · STEREO</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Vinyl Shadow on Surface */}
        <div
          className="vinyl-projected-shadow"
          style={{
            transform: `scale(${1 - Math.abs(tilt.x) * 0.01}) translateY(${
              Math.abs(tilt.y) * 2
            }px)`,
          }}
        />

        {/* Floating Interactive Badge Pill */}
        <div className="vinyl-status-pill">
          <span className="status-live-indicator" />
          <Disc3 size={13} className="spin-icon" />
          <span>VINILO DE COLECCIÓN · 33⅓ RPM</span>
          <span className="equalizer-mini" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </div>
      </div>
    </div>
  );
}
