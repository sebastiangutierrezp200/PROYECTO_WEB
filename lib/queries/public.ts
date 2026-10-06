import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { configured } from "@/lib/supabase/server";
import { defaultTheme, demoData } from "@/lib/demo";
import type { RecordData, Theme, PageData } from "@/types/cms";
export const getPublicData = cache(
  async (): Promise<Record<string, RecordData[]>> => {
    if (!configured()) return demoData;
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false } },
    );
    const { data, error } = await db.rpc("public_content");
    if (error)
      throw new Error(
        "No se pudo cargar el contenido publicado. Comprueba las migraciones de Supabase.",
      );
    return data as Record<string, RecordData[]>;
  },
);
export async function getTheme(): Promise<Theme> {
  const data = await getPublicData();
  return {
    ...defaultTheme,
    ...((data.theme_settings?.[0]?.tokens as Partial<Theme>) || {}),
  };
}
export async function getSettings(): Promise<Record<string, unknown>> {
  const d = await getPublicData();
  return (d.site_settings?.find((s) => s.key === "general")?.value ||
    {}) as Record<string, unknown>;
}
export async function getPage(slug: string) {
  return (await getPublicData()).pages?.find((p) => p.slug === slug) as
    PageData | undefined;
}
