"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll-driven floating vinyl record.
 * Fixed background layer behind the page content: while the visitor scrolls,
 * the record spins like a turntable (scroll speed = spin speed), glides along
 * a smooth path across the content column, breathes in scale and fades so the
 * text always stays readable. Respects prefers-reduced-motion.
 */
export function FloatingVinylBackground() {
  const rigRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rig = rigRef.current;
    const disc = discRef.current;
    const glow = glowRef.current;
    if (!rig || !disc || !glow) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    let raf = 0;
    let currentScrollY = window.scrollY;
    let lastY = currentScrollY;
    let lastT = performance.now();
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    let angle = 0; // accumulated rotation (deg)
    let velocity = 0; // smoothed px/ms
    let tiltX = 0;
    let tiltY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let curX = 0;
    let curY = 0;
    let curScale = 1;
    let curOpacity = 1;

    const onScroll = () => {
      currentScrollY = window.scrollY;
    };

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    };

    const onPointer = (e: PointerEvent) => {
      pointerX = (e.clientX / vw - 0.5) * 2;
      pointerY = (e.clientY / vh - 0.5) * 2;
    };

    const frame = (now: number) => {
      const dt = Math.min(64, now - lastT) || 16;
      lastT = now;

      const y = currentScrollY;
      const p = Math.min(1, Math.max(0, y / maxScroll)); // page progress 0..1
      const heroP = Math.min(1, y / (vh * 0.9)); // hero exit progress 0..1

      // Scroll velocity (smoothed) → turntable spin boost + tilt
      const instant = (y - lastY) / dt;
      lastY = y;
      velocity += (instant - velocity) * 0.12;

      // Idle spin 33⅓ rpm-ish + scroll-driven turntable spin boost
      angle += dt * 0.025 + velocity * dt * 0.48;

      const mobile = vw < 1100;
      const amp = mobile ? 0.18 : 0.15; // horizontal travel (fraction of vw)

      // Gentle continuous levitation bob + scroll-driven figure-8 path along the page
      const floatBobY = Math.sin(now * 0.0018) * 14;
      const floatBobX = Math.cos(now * 0.0013) * 10;

      const targetX =
        (mobile ? 0.14 : 0.14) * (1 - heroP) * vw +
        Math.sin(p * Math.PI * 3.5) * amp * vw * heroP +
        floatBobX;
      const targetY =
        (-0.04 + 0.12 * heroP) * vh +
        Math.cos(p * Math.PI * 4) * 0.1 * vh * heroP +
        floatBobY;
      const targetScale = 1.04 - heroP * 0.14 + Math.sin(p * Math.PI * 2) * 0.1;
      const targetOpacity = mobile
        ? 0.34 - heroP * 0.08
        : 0.46 - heroP * 0.1;

      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      curScale += (targetScale - curScale) * 0.08;
      curOpacity += (targetOpacity - curOpacity) * 0.1;

      const vTilt = Math.max(-1, Math.min(1, velocity * 0.7));
      tiltX += (pointerY * -10 + vTilt * 18 + 20 + Math.sin(p * Math.PI * 3) * 8 - tiltX) * 0.07;
      tiltY += (pointerX * 12 - 16 + Math.cos(p * Math.PI * 3) * 12 - tiltY) * 0.07;

      rig.style.transform = `translate3d(calc(-50% + ${curX.toFixed(1)}px), calc(-50% + ${curY.toFixed(1)}px), 0) scale(${curScale.toFixed(3)})`;
      rig.style.opacity = curOpacity.toFixed(3);
      disc.style.transform = `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(${(angle % 360).toFixed(2)}deg)`;

      const energy = Math.min(1, Math.abs(velocity) * 0.9);
      glow.style.opacity = (0.55 + energy * 0.45).toFixed(3);
      glow.style.transform = `scale(${(1 + energy * 0.18).toFixed(3)})`;

      raf = requestAnimationFrame(frame);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <div className="vinyl-scroll-layer" aria-hidden="true">
      <div ref={rigRef} className="vinyl-scroll-rig">
        <div ref={glowRef} className="vinyl-scroll-glow" />
        <div className="vinyl-scroll-waves">
          <span />
          <span />
          <span />
        </div>
        <div ref={discRef} className="vinyl-scroll-disc">
          <div className="vinyl-scroll-grooves" />
          <div className="vinyl-scroll-sheen" />
          <div className="vinyl-scroll-label">
            <svg viewBox="0 0 200 200" className="vinyl-scroll-label-text">
              <defs>
                <path
                  id="vinylLabelCircle"
                  d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"
                />
              </defs>
              <text>
                <textPath href="#vinylLabelCircle">
                  LEYMAR · LA PSICÓLOGA DE LA SALSA · SIDE A · 33⅓ RPM ·
                </textPath>
              </text>
            </svg>
            <span className="vinyl-scroll-brand">LEYMAR</span>
            <span className="vinyl-scroll-hole" />
          </div>
        </div>
      </div>
    </div>
  );
}
