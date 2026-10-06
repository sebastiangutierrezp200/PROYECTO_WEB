import "server-only";
import { redirect } from "next/navigation";
import { configured, supabaseServer } from "@/lib/supabase/server";
import { can } from "@/lib/permissions";
import type { Role } from "@/types/cms";
export async function requireUser(category = "content", action = "read") {
  if (!configured()) redirect("/admin/login");
  const db = await supabaseServer();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await db
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (!profile || !["super_admin", "admin", "editor"].includes(profile.role))
    throw new Error("Tu cuenta no tiene un rol de administración asignado.");
  const role = profile.role as Role;
  if (!can(role, category, action))
    throw new Error("Tu rol no tiene permiso para esta acción.");
  return { db, user, profile, role };
}
