"use server";
import { cookies, headers } from "next/headers";
import { configured, supabaseServer } from "@/lib/supabase/server";
import { DEMO_ADMIN_COOKIE, DEMO_ADMIN_TOKEN } from "@/lib/demo-db";
import { redirect } from "next/navigation";
import { z } from "zod";

const STUDIO_VALID_EMAILS = new Set([
  "admin@leymar.com",
  "admin@leymar.local",
  "leymar@studio.com",
  "leymar@oficial.com",
]);

const STUDIO_VALID_PASSWORDS = new Set([
  "leymaradmin2026!",
  "leymaradmin2026",
  "leymar2026!",
  "leymar2026",
]);

async function isHttpsRequest(): Promise<boolean> {
  try {
    const h = await headers();
    const proto = h.get("x-forwarded-proto") || "";
    if (proto.toLowerCase().includes("https")) return true;
    const origin = h.get("origin") || h.get("referer") || "";
    if (origin.toLowerCase().startsWith("https://")) return true;
  } catch {
    // Ignore header read errors
  }
  return false;
}

export async function login(_: unknown, form: FormData) {
  const rawEmail = String(form.get("email") || "").trim().toLowerCase();
  const rawPassword = String(form.get("password") || "").trim();

  const parsed = z
    .object({ email: z.email(), password: z.string().min(6).max(200) })
    .safeParse({ email: rawEmail, password: rawPassword });

  if (!parsed.success) {
    return { error: "Revisa tu correo y contraseña." };
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const normalizedPassword = parsed.data.password.trim().toLowerCase();

  const envAdminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const envAdminPassword = (process.env.ADMIN_PASSWORD || "").trim();
  const matchesEnvAdmin =
    Boolean(envAdminEmail && envAdminPassword) &&
    normalizedEmail === envAdminEmail &&
    rawPassword === envAdminPassword;

  const allowDefaultStudio = process.env.DISABLE_DEMO_ADMIN_LOGIN !== "true";
  const matchesDefaultStudio =
    allowDefaultStudio &&
    STUDIO_VALID_EMAILS.has(normalizedEmail) &&
    STUDIO_VALID_PASSWORDS.has(normalizedPassword);

  // Honor configured Studio Admin / env admin credentials on any device/environment
  if (matchesEnvAdmin || matchesDefaultStudio) {
    const cookieStore = await cookies();
    const isHttps = await isHttpsRequest();
    cookieStore.set(DEMO_ADMIN_COOKIE, DEMO_ADMIN_TOKEN, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    redirect("/admin");
  }

  if (!configured()) {
    return {
      error:
        "Credenciales inválidas. Usa el correo oficial admin@leymar.com y tu contraseña maestra.",
    };
  }

  try {
    const db = await supabaseServer();
    const { error } = await db.auth.signInWithPassword(parsed.data);
    if (error)
      return { error: "No pudimos iniciar sesión. Revisa tus credenciales." };
  } catch {
    return { error: "No se pudo conectar al servidor de autenticación." };
  }
  redirect("/admin");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_ADMIN_COOKIE);
  if (configured()) {
    try {
      const db = await supabaseServer();
      await db.auth.signOut();
    } catch {
      // Ignore signout errors when fallback session is used
    }
  }
  redirect("/admin/login");
}
