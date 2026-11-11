"use client";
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
      initial={{ y: enabled && !reduced ? 6 : 0 }}
      whileInView={enabled && !reduced ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      viewport={{ once: true, amount: 0.04 }}
    >
      {children}
    </motion.div>
  );
}
export function SmoothScroll({ enabled: _enabled }: { enabled: boolean }) {
  // Native scrolling avoids Lenis wheel/touch input latency across mobile & desktop navigation.
  return null;
}
