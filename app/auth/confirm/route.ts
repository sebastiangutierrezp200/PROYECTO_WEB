import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  if (token && (type === "invite" || type === "recovery")) {
    const db = await supabaseServer();
    const { error } = await db.auth.verifyOtp({ token_hash: token, type });
    if (!error)
      return NextResponse.redirect(new URL("/admin/set-password", request.url));
  }
  return NextResponse.redirect(
    new URL("/admin/login?error=invalid-link", request.url),
  );
}
