"use client";
import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
export function Reveal({
  children,
  enabled = true,
}: {
  children: React.ReactNode;
  enabled?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ y: enabled && !reduced ? 18 : 0 }}
      whileInView={enabled && !reduced ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.65 }}
      viewport={{ once: true, amount: 0.12 }}
    >
      {children}
    </motion.div>
  );
}
export function SmoothScroll({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let dispose = () => {};
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ autoRaf: true, anchors: true, duration: 1 });
      dispose = () => lenis.destroy();
    });
    return () => {
      cancelled = true;
      dispose();
    };
  }, [enabled]);
  return null;
}
