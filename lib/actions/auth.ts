"use server";
import { supabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { z } from "zod";
export async function login(_: unknown, form: FormData) {
  const parsed = z
    .object({ email: z.email(), password: z.string().min(8).max(200) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return { error: "Revisa tu correo y contraseña (mínimo 8 caracteres)." };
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
  const db = await supabaseServer();
  await db.auth.signOut();
  redirect("/admin/login");
}
