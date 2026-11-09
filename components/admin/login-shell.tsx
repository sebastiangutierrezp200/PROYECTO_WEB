"use client";
import { useRef, type ReactNode, type PointerEvent } from "react";

/**
 * Fullscreen login shell. Tracks the pointer and exposes its position as
 * CSS variables (--mx / --my, range -1..1) so the stage can react with a
 * subtle parallax depth effect. No re-renders: values are written directly.
 */
export function LoginShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef<number | null>(null);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
    });
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--mx", "0");
    el.style.setProperty("--my", "0");
  };

  return (
    <main
      ref={ref}
      className="lx-root"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </main>
  );
}
