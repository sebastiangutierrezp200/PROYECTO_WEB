"use client";
import { useEffect, useRef } from "react";
import { LeymarWordmark } from "./leymar-wordmark";
export function SiteEffects({
  cursor,
  loader,
  enabled,
}: {
  cursor: boolean;
  loader: boolean;
  enabled: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      !cursor ||
      !enabled ||
      !matchMedia("(pointer: fine)").matches ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const move = (event: PointerEvent) => {
      if (ref.current) {
        ref.current.style.transform = `translate(${event.clientX}px,${event.clientY}px)`;
        ref.current.style.opacity = "1";
      }
    };
    const hide = () => {
      if (ref.current) ref.current.style.opacity = "0";
    };
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
    };
  }, [cursor, enabled]);
  return (
    <>
      {cursor && enabled && (
        <div ref={ref} className="cursor-accent" aria-hidden="true" />
      )}
      {loader && enabled && (
        <div className="brand-intro" aria-hidden="true">
          <LeymarWordmark />
        </div>
      )}
    </>
  );
}
