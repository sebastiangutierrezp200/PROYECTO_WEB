import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { configured, supabaseServer } from "@/lib/supabase/server";
import { can } from "@/lib/permissions";
import {
  createDemoDb,
  syncRemoteStore,
  DEMO_ADMIN_COOKIE,
  DEMO_ADMIN_ID,
  DEMO_ADMIN_TOKEN,
} from "@/lib/demo-db";
import type { Role } from "@/types/cms";

export async function requireUser(category = "content", action = "read") {
  const cookieStore = await cookies();
  const session = cookieStore.get(DEMO_ADMIN_COOKIE)?.value;

  // Always honor the Studio Admin session cookie first (works locally & on Vercel)
  if (session === DEMO_ADMIN_TOKEN) {
    const role: Role = "super_admin";
    if (!can(role, category, action)) {
      throw new Error("Tu rol no tiene permiso para esta acción.");
    }
    await syncRemoteStore();
    const db = createDemoDb() as unknown as Awaited<
      ReturnType<typeof supabaseServer>
    >;
    const user = { id: DEMO_ADMIN_ID, email: "admin@leymar.com" };
    const profile = {
      id: DEMO_ADMIN_ID,
      display_name: "Leymar · Super Admin",
      avatar_url: "/brand/leymar-portrait.png",
      role: "super_admin" as Role,
    };
    return { db, user, profile, role };
  }

  if (!configured()) {
    redirect("/admin/login");
  }

  try {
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
  } catch {
    redirect("/admin/login");
  }
}
