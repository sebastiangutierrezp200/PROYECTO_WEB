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

    const finePointer = matchMedia("(pointer: fine)").matches;
    let raf = 0;
    let currentScrollY = window.scrollY;
    let lastY = currentScrollY;
    let lastT = performance.now();
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    let angle = (currentScrollY * 0.18) % 360;
    let velocity = 0;
    let tiltX = 20;
    let tiltY = -16;
    let pointerX = 0;
    let pointerY = 0;
    let settledFrames = 0;

    const computeTargets = (y: number) => {
      const p = Math.min(1, Math.max(0, y / maxScroll));
      const heroP = Math.min(1, y / Math.max(1, vh * 0.9));
      const mobile = vw < 1100;
      const amp = mobile ? 0.14 : 0.15;
      const targetX =
        0.14 * (1 - heroP) * vw + Math.sin(p * Math.PI * 3.5) * amp * vw * heroP;
      const targetY =
        (-0.04 + 0.12 * heroP) * vh + Math.cos(p * Math.PI * 4) * 0.1 * vh * heroP;
      const targetScale = 1.04 - heroP * 0.14 + Math.sin(p * Math.PI * 2) * 0.08;
      const targetOpacity = mobile ? 0.24 - heroP * 0.06 : 0.44 - heroP * 0.1;
      return { p, targetX, targetY, targetScale, targetOpacity, mobile };
    };

    const init = computeTargets(currentScrollY);
    let curX = init.targetX;
    let curY = init.targetY;
    let curScale = init.targetScale;
    let curOpacity = init.targetOpacity;

    const applyVisuals = (mobile: boolean) => {
      rig.style.transform = `translate3d(calc(-50% + ${curX.toFixed(1)}px), calc(-50% + ${curY.toFixed(1)}px), 0) scale(${curScale.toFixed(3)})`;
      rig.style.opacity = curOpacity.toFixed(3);
      if (mobile || !finePointer) {
        disc.style.transform = `rotate(${(angle % 360).toFixed(2)}deg)`;
      } else {
        disc.style.transform = `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(${(angle % 360).toFixed(2)}deg)`;
      }
      const energy = Math.min(1, Math.abs(velocity) * 0.9);
      glow.style.opacity = (0.52 + energy * 0.4).toFixed(3);
      if (!mobile && finePointer) {
        glow.style.transform = `scale(${(1 + energy * 0.16).toFixed(3)})`;
      }
    };

    const scheduleFrame = () => {
      if (raf || document.hidden) return;
      lastT = performance.now();
      settledFrames = 0;
      raf = requestAnimationFrame(frame);
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(48, now - lastT) || 16;
      lastT = now;

      const y = currentScrollY;
      const { p, targetX, targetY, targetScale, targetOpacity, mobile } =
        computeTargets(y);

      const instant = (y - lastY) / dt;
      lastY = y;
      velocity += (instant - velocity) * 0.18;
      angle += velocity * dt * 0.45 + Math.abs(instant) * dt * 0.04;

      const dx = targetX - curX;
      const dy = targetY - curY;
      const ds = targetScale - curScale;
      const dop = targetOpacity - curOpacity;

      curX += dx * 0.16;
      curY += dy * 0.16;
      curScale += ds * 0.16;
      curOpacity += dop * 0.16;

      if (finePointer && !mobile) {
        const vTilt = Math.max(-1, Math.min(1, velocity * 0.7));
        tiltX +=
          (pointerY * -10 + vTilt * 18 + 20 + Math.sin(p * Math.PI * 3) * 8 - tiltX) *
          0.14;
        tiltY += (pointerX * 12 - 16 + Math.cos(p * Math.PI * 3) * 12 - tiltY) * 0.14;
      }

      applyVisuals(mobile);

      const settled =
        Math.abs(dx) < 0.25 &&
        Math.abs(dy) < 0.25 &&
        Math.abs(ds) < 0.002 &&
        Math.abs(dop) < 0.002 &&
        Math.abs(velocity) < 0.005;

      if (settled) {
        settledFrames += 1;
      } else {
        settledFrames = 0;
      }

      if (settledFrames < 10 && !document.hidden) {
        raf = requestAnimationFrame(frame);
      }
    };

    const onScroll = () => {
      currentScrollY = window.scrollY;
      scheduleFrame();
    };

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      scheduleFrame();
    };

    const onPointer = (e: PointerEvent) => {
      pointerX = (e.clientX / vw - 0.5) * 2;
      pointerY = (e.clientY / vh - 0.5) * 2;
      scheduleFrame();
    };

    applyVisuals(init.mobile);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    if (finePointer) {
      window.addEventListener("pointermove", onPointer, { passive: true });
    }
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (finePointer) {
        window.removeEventListener("pointermove", onPointer);
      }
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
