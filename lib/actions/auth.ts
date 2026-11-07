"use server";
import { cookies } from "next/headers";
import { configured, supabaseServer } from "@/lib/supabase/server";
import { DEMO_ADMIN_COOKIE, DEMO_ADMIN_TOKEN } from "@/lib/demo-db";
import { redirect } from "next/navigation";
import { z } from "zod";

const DEMO_VALID_EMAILS = new Set([
  "admin@leymar.com",
  "admin@leymar.local",
  "leymar@studio.com",
]);
const DEMO_VALID_PASSWORDS = new Set(["LeymarAdmin2026!", "Leymar2026!"]);

export async function login(_: unknown, form: FormData) {
  const parsed = z
    .object({ email: z.email(), password: z.string().min(8).max(200) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return { error: "Revisa tu correo y contraseña (mínimo 8 caracteres)." };

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const rawPassword = parsed.data.password;

  if (!configured()) {
    if (
      DEMO_VALID_EMAILS.has(normalizedEmail) &&
      DEMO_VALID_PASSWORDS.has(rawPassword)
    ) {
      const cookieStore = await cookies();
      cookieStore.set(DEMO_ADMIN_COOKIE, DEMO_ADMIN_TOKEN, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      redirect("/admin");
    }
    return {
      error: "Credenciales inválidas. Verifica tu correo y contraseña.",
    };
  }

  try {
    const db = await supabaseServer();
    const { error } = await db.auth.signInWithPassword(parsed.data);
    if (error)
      return { error: "No pudimos iniciar sesión. Revisa tus credenciales." };
  } catch {
    return { error: "Configura Supabase para iniciar sesión." };
  }
  redirect("/admin");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_ADMIN_COOKIE);
  if (configured()) {
    const db = await supabaseServer();
    await db.auth.signOut();
  }
  redirect("/admin/login");
}
