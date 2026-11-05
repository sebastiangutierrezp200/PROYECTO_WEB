import "server-only";
import { cookies } from "next/headers";
import type { Locale } from "./i18n";
export async function getLocale(): Promise<Locale> {
  return (await cookies()).get("leymar-language")?.value === "en" ? "en" : "es";
}
