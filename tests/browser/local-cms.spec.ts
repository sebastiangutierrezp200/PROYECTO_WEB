import { test, expect } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

test("language selector translates content and forms and persists on reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("link", { name: "LISTEN NOW", exact: true }),
  ).toBeVisible();
  await page.goto("/contacto");
  await expect(
    page.getByRole("heading", { name: "Let's connect." }),
  ).toBeVisible();
  await expect(page.getByLabel("Email address", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "SEND MESSAGE", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Let's connect." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "ES", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Conectemos." }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
});

test("Docker admin can log in, save an English block and read private preview", async ({
  page,
}, info) => {
  test.skip(
    !existsSync(".local/admin-access.json") || info.project.name !== "desktop",
    "Requires local Docker credentials; run once.",
  );
  const credentials = JSON.parse(
    readFileSync(".local/admin-access.json", "utf8"),
  );
  const env = Object.fromEntries(
    readFileSync(".env.local", "utf8")
      .trim()
      .split(/\r?\n/)
      .map((line) => [
        line.slice(0, line.indexOf("=")),
        line.slice(line.indexOf("=") + 1),
      ]),
  );
  const db = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } },
  );
  if (env.NEXT_PUBLIC_SUPABASE_URL !== "http://127.0.0.1:56321")
    throw new Error("Local tests must only run on LEYMAR Docker.");
  const { data: record, error } = await db
    .from("pages")
    .insert({
      title: "QA bilingual draft",
      slug: `qa-bilingual-${Date.now()}`,
      sections: [
        {
          id: "qa-hero",
          type: "hero_video",
          enabled: true,
          content: { title: "Prueba local", subtitle: "Solo borrador" },
          styles: { overlay: 0.45, height: "100vh" },
        },
      ],
      status: "draft",
    })
    .select()
    .single();
  if (error) throw error;
  try {
    await page.goto("/admin/login");
    await page.getByLabel("Correo electrónico").fill(credentials.email);
    await page
      .getByLabel("Contraseña", { exact: true })
      .fill(credentials.password);
    await page.getByRole("button", { name: "Entrar al estudio" }).click();
    await expect(page).not.toHaveURL(/login$/);
    await page.goto(`/admin/pages/${record.id}`);
    await page.getByRole("button", { name: "Editar", exact: true }).click();
    await page
      .getByText("English · Traducción del bloque", { exact: true })
      .click();
    await page
      .getByRole("article")
      .getByLabel("Título · English", { exact: true })
      .fill("Local English preview");
    await page
      .getByRole("button", { name: "Guardar borrador", exact: true })
      .click();
    await expect(
      page.getByText("Cambios guardados.", { exact: true }),
    ).toBeVisible();
    const { data: saved } = await db
      .from("pages")
      .select("sections")
      .eq("id", record.id)
      .single();
    expect(saved?.sections[0].content.title_en).toBe("Local English preview");
    await page.goto(`/preview/${record.id}`);
    await expect(
      page.getByRole("heading", { name: "Prueba local", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Local English preview", exact: true }),
    ).toBeVisible();
    await page.screenshot({ path: "test-results/private-preview-english.png" });
  } finally {
    await db.from("page_sections").delete().eq("page_id", record.id);
    await db.from("pages").delete().eq("id", record.id);
  }
});
