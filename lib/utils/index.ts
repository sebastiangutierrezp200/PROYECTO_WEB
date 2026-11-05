import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export function str(value: unknown) {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}
export function safeUrl(value: unknown, fallback = "") {
  const s = str(value).trim();
  return /^(https?:\/\/|mailto:|tel:)/i.test(s) ||
    (s.startsWith("/") && !s.startsWith("//") && !s.includes("\\"))
    ? s
    : fallback;
}
export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
export function formatDate(value: unknown, locale = "es") {
  const d = new Date(str(value));
  return Number.isNaN(d.getTime())
    ? locale === "en"
      ? "Date to be confirmed"
      : "Fecha por confirmar"
    : new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-CO", {
        dateStyle: "long",
        timeZone: "America/Bogota",
      }).format(d);
}
