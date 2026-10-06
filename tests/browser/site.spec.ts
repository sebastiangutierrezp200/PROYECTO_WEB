import { test, expect } from "@playwright/test";
import { existsSync } from "node:fs";
const connected = existsSync(".local/admin-access.json");
test("public navigation, layout, metadata and honest demo forms", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("complementary", { name: "Perfil de la artista" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Activar tema claro" }).click();
  await expect(page.locator(".isak-site")).toHaveAttribute(
    "data-mode",
    "light",
  );
  await expect(page.locator(".site-header > .brand")).toHaveCSS(
    "color",
    "rgb(40, 40, 41)",
  );
  await page.screenshot({
    path: `test-results/isak-light-${testInfo.project.name}.png`,
  });
  await page.getByRole("button", { name: "Activar tema oscuro" }).click();
  await expect(page.locator(".isak-site")).toHaveAttribute("data-mode", "dark");
  await expect(page.locator(".site-header > .brand")).toHaveCSS(
    "color",
    "rgb(255, 255, 255)",
  );
  await page.screenshot({
    path: `test-results/isak-dark-${testInfo.project.name}.png`,
  });
  await expect(
    page.getByRole("heading", { name: "LEYMAR", exact: true, level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "ESCUCHAR AHORA" }),
  ).toHaveAttribute("href", "/musica");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
  ).toBe(true);
  const titleBounds = await page
    .locator(".hero-copy h1")
    .evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const r = range.getBoundingClientRect();
      return { left: r.left, right: r.right, viewport: window.innerWidth };
    });
  expect(titleBounds.left).toBeGreaterThanOrEqual(0);
  expect(titleBounds.right).toBeLessThanOrEqual(titleBounds.viewport);
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await page
      .getByRole("navigation", { name: "Navegación móvil" })
      .getByRole("link", { name: "Música", exact: true })
      .click();
    await expect(page).toHaveURL(/musica$/);
  } else await page.getByRole("link", { name: "ESCUCHAR AHORA" }).click();
  await expect(
    page.getByRole("heading", { name: "Música", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Tu próximo lanzamiento" }).click();
  await expect(
    page.getByRole("heading", { name: "Tu próximo lanzamiento" }),
  ).toBeVisible();
  for (const route of [
    "/leymar",
    "/videos",
    "/conciertos",
    "/galeria",
    "/galeria/galeria-demo",
    "/prensa",
    "/contacto",
  ]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      ),
    ).toBe(true);
  }
  if (connected)
    await expect(
      page.getByRole("button", { name: "ENVIAR MENSAJE" }),
    ).toBeEnabled();
  else
    await expect(
      page.getByRole("button", { name: "ENVIAR MENSAJE" }),
    ).toBeDisabled();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /contacto$/,
  );
  await page.goto("/admin");
  await expect(page).toHaveURL(/admin\/login$/);
  await expect(
    page.getByRole("heading", {
      name: connected
        ? "Bienvenida al estudio."
        : "Conecta Supabase para empezar.",
    }),
  ).toBeVisible();
  await page.goto("/preview/10000000-0000-4000-8000-000000000001");
  await expect(page).toHaveURL(/admin\/login$/);
  expect(errors).toEqual([]);
  await page.screenshot({
    path: `test-results/login-${testInfo.project.name}.png`,
    fullPage: true,
    caret: "initial",
  });
  await page.goto("/");
  await page.screenshot({
    path: `test-results/home-${testInfo.project.name}.png`,
    fullPage: true,
    caret: "initial",
  });
});
test("invalid forms and unavailable service do not claim success", async ({
  request,
}) => {
  const invalid = await request.post("/api/forms", {
    data: { kind: "contact", email: "bad" },
  });
  expect(invalid.status()).toBe(400);
  if (connected) return;
  const valid = await request.post("/api/forms", {
    data: {
      kind: "contact",
      name: "QA",
      email: "qa@example.com",
      subject: "Consulta",
      message: "Mensaje de prueba local.",
      consent: true,
    },
  });
  expect(valid.status()).toBe(503);
  expect((await valid.json()).ok).toBeUndefined();
});
