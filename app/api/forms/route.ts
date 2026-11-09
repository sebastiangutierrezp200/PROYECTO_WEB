import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createHmac } from "node:crypto";
import { contactSchema, newsletterSchema } from "@/lib/validators";
import { configured, serviceClient } from "@/lib/supabase/server";
import { submitPublicFormToStore } from "@/lib/demo-db";

export async function POST(request: Request) {
  try {
    if (Number(request.headers.get("content-length") || 0) > 15000)
      return NextResponse.json(
        { error: "Mensaje demasiado largo." },
        { status: 413 },
      );
    const text = await request.text();
    if (text.length > 15000)
      return NextResponse.json(
        { error: "Mensaje demasiado largo." },
        { status: 413 },
      );
    const { kind, ...input } = JSON.parse(text);
    const parsed = (
      kind === "contact"
        ? contactSchema
        : kind === "newsletter"
          ? newsletterSchema
          : null
    )?.safeParse(input);
    if (!parsed?.success)
      return NextResponse.json(
        { error: "Revisa los campos y acepta el consentimiento." },
        { status: 400 },
      );
    if (parsed.data.website) return NextResponse.json({ ok: true });
    const origin = request.headers.get("origin");
    const reqHost =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      new URL(request.url).host;
    if (origin && reqHost && new URL(origin).host !== reqHost)
      return NextResponse.json(
        { error: "Origen no permitido." },
        { status: 403 },
      );

    // Always store in the local/studio store so /admin/messages and /admin/newsletter update live
    submitPublicFormToStore(
      kind as "contact" | "newsletter",
      parsed.data as Record<string, unknown>,
    );
    revalidatePath("/admin");
    revalidatePath("/admin/messages");
    revalidatePath("/admin/newsletter");

    if (!configured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ ok: true });
    }
    const db = serviceClient();
    const ip = process.env.VERCEL
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
        "unknown"
      : "local";
    const key = createHmac(
      "sha256",
      process.env.RATE_LIMIT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY!,
    )
      .update(`${kind}:${ip}`)
      .digest("hex");
    const { error } = await db.rpc("submit_form", {
      p_kind: kind,
      p_data: parsed.data,
      p_key: key,
    });
    if (error) {
      if (error.message.includes("RATE_LIMIT"))
        return NextResponse.json(
          {
            error:
              "Has enviado varias solicitudes. Intenta de nuevo dentro de una hora.",
          },
          { status: 429 },
        );
      throw error;
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error:
          "No se pudo enviar. Verifica los datos e inténtalo de nuevo.",
      },
      { status: 503 },
    );
  }
}
