import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function getSupabasePublicKey() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export const configured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getSupabasePublicKey();
  if (!url || !key) return false;
  if (
    (url.includes("127.0.0.1:56321") || url.includes("localhost:56321")) &&
    process.env.ENABLE_LOCAL_SUPABASE !== "true"
  ) {
    return false;
  }
  return true;
};

export async function supabaseServer() {
  if (!configured())
    throw new Error("Configura Supabase en .env.local para utilizar el CMS.");
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    getSupabasePublicKey()!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (values) => {
          try {
            values.forEach(({ name, value, options }) =>
              store.set(name, value, options),
            );
          } catch {
            /* Server Components cannot persist cookies; proxy refreshes the session. */
          }
        },
      },
    },
  );
}

export function serviceClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !configured())
    throw new Error("El servicio de formularios aún no está configurado.");
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
