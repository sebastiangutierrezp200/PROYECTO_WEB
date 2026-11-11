import type { ReactNode } from "react";
import { normalizeLeymarCase } from "@/lib/utils/brand";

/** Renders "LEYMAR" using the custom stylized "L" extracted from the official logo. */
export function LeymarWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`leymar-wordmark ${className}`.trim()}>
      <img
        src="/brand/leymar-l.png"
        alt=""
        aria-hidden="true"
        className="leymar-wordmark-l"
        draggable={false}
      />
      <span className="sr-only">L</span>
      <span className="leymar-wordmark-rest">EYMAR</span>
    </span>
  );
}

/** Renders a heading/label string with every "LEYMAR" token upgraded to <LeymarWordmark />. */
export function LeymarPhrase({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}): ReactNode {
  const normalized = normalizeLeymarCase(text);
  const parts = normalized.split(/(\bLEYMAR\b)/g);
  if (parts.length === 1) return normalized;
  return (
    <>
      {parts.map((part, idx) =>
        part === "LEYMAR" ? (
          <LeymarWordmark key={idx} className={className} />
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}
