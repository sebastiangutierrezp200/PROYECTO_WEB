"use client";
import { createContext, useContext, useTransition } from "react";
import { useRouter } from "next/navigation";
import { translate, type Locale } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";
export function LocalDate({ value }: { value: unknown }) {
  return <>{formatDate(value, useContext(LanguageContext))}</>;
}
export const LanguageContext = createContext<Locale>("es");
export function useTranslation() {
  const locale = useContext(LanguageContext);
  return (text: string) => translate(text, locale);
}
export function T({ text }: { text: string }) {
  return <>{useTranslation()(text)}</>;
}
export function LanguageSwitch() {
  const locale = useContext(LanguageContext);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div
      className="language-switch"
      role="group"
      aria-label="Idioma / Language"
    >
      {(["es", "en"] as const).map((lang) => (
        <button
          type="button"
          key={lang}
          lang={lang}
          aria-pressed={lang === locale}
          disabled={pending}
          onClick={() => {
            document.cookie = `leymar-language=${lang};path=/;max-age=31536000;SameSite=Lax`;
            document.documentElement.lang = lang;
            startTransition(() => router.refresh());
          }}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
