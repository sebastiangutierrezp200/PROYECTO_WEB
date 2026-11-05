"use server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { serviceClient, supabaseServer } from "@/lib/supabase/server";
import type { ActionResult } from "./cms";
export async function inviteUser(input: unknown): Promise<ActionResult> {
  try {
    const { user } = await requireUser("users", "create");
    const data = z
      .object({
        email: z.email(),
        display_name: z.string().min(2).max(100),
        role: z.enum(["editor", "admin", "super_admin"]),
      })
      .parse(input);
    const db = serviceClient();
    const { data: result, error } = await db.auth.admin.inviteUserByEmail(
      data.email,
      {
        data: { display_name: data.display_name },
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/admin/set-password`,
      },
    );
    if (error || !result.user)
      throw new Error(error?.message || "No se pudo enviar la invitación.");
    const { error: profileError } = await db
      .from("profiles")
      .upsert({
        id: result.user.id,
        display_name: data.display_name,
        role: data.role,
      });
    if (profileError)
      throw new Error(
        "La invitación fue enviada, pero falta asignar el perfil desde Supabase.",
      );
    await db
      .from("activity_logs")
      .insert({
        user_id: user.id,
        action: "invite",
        entity_type: "profiles",
        entity_id: result.user.id,
        metadata: { role: data.role },
      });
    return { ok: true, id: result.user.id };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo invitar.",
    };
  }
}
export async function setPassword(password: string): Promise<ActionResult> {
  try {
    await requireUser();
    const parsed = z
      .string()
      .min(12, "Usa al menos 12 caracteres.")
      .max(128)
      .parse(password);
    const db = await supabaseServer();
    const { error } = await db.auth.updateUser({ password: parsed });
    if (error) throw error;
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error:
        e instanceof Error ? e.message : "No se pudo cambiar la contraseña.",
    };
  }
}
