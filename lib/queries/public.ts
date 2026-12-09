import "server-only";
import { cache } from "react";
import { getLocale } from "@/lib/locale-server";
import { localize } from "@/lib/i18n";
import { normalizePublicBrandData } from "@/lib/utils/brand";
import { findPageBySlug } from "@/lib/routing";
import { createClient } from "@supabase/supabase-js";
import { configured } from "@/lib/supabase/server";
import { defaultTheme } from "@/lib/demo";
import { getPublicContentFromStore, syncRemoteStore } from "@/lib/demo-db";
import type { RecordData, Theme, PageData } from "@/types/cms";

export const getPublicData = cache(
  async (): Promise<Record<string, RecordData[]>> => {
    const locale = await getLocale();
    const prepare = (raw: Record<string, RecordData[]>) =>
      normalizePublicBrandData(localize(raw, locale));
    if (!configured()) {
      await syncRemoteStore();
      return prepare(getPublicContentFromStore());
    }
    try {
      const supabaseKey =
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const db = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        supabaseKey!,
        { auth: { persistSession: false } },
      );
      const { data, error } = await db.rpc("public_content");
      if (error || !data) {
        return prepare(getPublicContentFromStore());
      }
      return prepare(data as Record<string, RecordData[]>);
    } catch {
      return prepare(getPublicContentFromStore());
    }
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
  return findPageBySlug((await getPublicData()).pages, slug) as
    | PageData
    | undefined;
}
