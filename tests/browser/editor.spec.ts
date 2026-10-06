import { test, expect } from "@playwright/test";
import { build } from "esbuild";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
let server: Server;
let origin: string;
// Isolated test harness: never a public route or an authentication bypass.
test.beforeAll(async () => {
  const bundle = await build({
    entryPoints: ["tests/fixtures/block-editor.tsx"],
    bundle: true,
    conditions: ["style"],
    external: ["/template/*"],
    write: false,
    outdir: "test-results/editor-bundle",
    entryNames: "fixture",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"', "process.env": "{}" },
    loader: { ".woff": "dataurl", ".woff2": "dataurl" },
  });
  const js = bundle.outputFiles.find((f) => f.path.endsWith(".js"))!.contents;
  const css = bundle.outputFiles.find((f) => f.path.endsWith(".css"))!.contents;
  server = createServer((req, res) => {
    if (req.url === "/fixture.js") {
      res.writeHead(200, { "Content-Type": "text/javascript" }).end(js);
      return;
    }
    if (req.url === "/fixture.css") {
      res.writeHead(200, { "Content-Type": "text/css" }).end(css);
      return;
    }
    if (req.url !== "/") {
      res.writeHead(404).end();
      return;
    }
    res
      .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
      .end(
        '<!doctype html><html lang="es"><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/fixture.css"></head><body><div id="root"></div><script src="/fixture.js"></script></body></html>',
      );
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
test.afterAll(async () => {
  if (server)
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
});
test("Hero editing, video selection, percentage, visibility, duplicate and reordering", async ({
  page,
}, testInfo) => {
  await page.goto(origin);
  const hero = page.getByRole("article", {
    name: "HERO PRINCIPAL",
    exact: true,
  });
  await expect(hero).toBeVisible();
  for (const label of [
    "Editar",
    "Duplicar bloque",
    "Ocultar bloque",
    "Mover",
    "Eliminar bloque",
  ])
    await expect(
      hero.getByRole("button", { name: label, exact: true }),
    ).toBeVisible();
  await hero.getByRole("button", { name: "Editar", exact: true }).click();
  await hero.getByLabel("Título", { exact: true }).fill("LEYMAR EN VIVO");
  await expect(
    page.getByRole("heading", { name: "LEYMAR EN VIVO", exact: true }),
  ).toBeVisible();
  await hero.getByLabel("Tipo de fondo", { exact: true }).selectOption("video");
  await hero
    .getByRole("button", { name: "Cambiar video", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Video de prueba", exact: true })
    .click();
  await expect(hero.getByLabel("Video", { exact: true })).toHaveValue(
    "/videos/qa.mp4",
  );
  const overlay = hero.getByRole("slider", { name: "Overlay (%)" });
  await overlay.focus();
  await overlay.press("ArrowRight");
  await expect(overlay).toHaveValue("46");
  await expect(page.locator(".hero-shade")).toHaveCSS("opacity", "0.46");
  await hero.getByLabel("Altura (ej. 100vh)").fill("80vh");
  await hero
    .getByRole("button", { name: "Ocultar bloque", exact: true })
    .click();
  await expect(page.locator(".artist-hero")).toHaveCount(0);
  await hero
    .getByRole("button", { name: "Activar bloque", exact: true })
    .click();
  await hero
    .getByRole("button", { name: "Duplicar bloque", exact: true })
    .click();
  const copy = page.getByRole("article", {
    name: "HERO PRINCIPAL (copia)",
    exact: true,
  });
  await expect(copy).toBeVisible();
  await copy
    .getByRole("button", { name: "Eliminar bloque", exact: true })
    .click();
  await expect(copy).toHaveCount(0);
  await hero.getByRole("button", { name: "Mover", exact: true }).click();
  await hero.getByLabel("Mover a posición").selectOption("2");
  await expect(page.locator(".block-card").last()).toHaveAttribute(
    "aria-label",
    "HERO PRINCIPAL",
  );
  const data = JSON.parse(
    (await page.locator("#block-data").textContent()) || "[]",
  );
  expect(data[2].styles.overlay).toBe(0.46);
  expect(data[2].styles.height).toBe("80vh");
  expect(data[2].content.title).toBe("LEYMAR EN VIVO");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `test-results/editor-${testInfo.project.name}.png`,
    fullPage: true,
    caret: "initial",
  });
});
test("keyboard drag handle moves the block", async ({ page }) => {
  await page.goto(origin);
  const handle = page.getByRole("button", {
    name: "Mover bloque 1",
    exact: true,
  });
  await handle.focus();
  await handle.press("Space");
  await expect(handle).toHaveAttribute("aria-pressed", "true");
  await handle.press("ArrowDown");
  await expect(page.locator('[id^="DndLiveRegion"]')).toContainText("latest");
  await handle.press("Space");
  await expect(page.locator(".block-card").nth(1)).toHaveAttribute(
    "aria-label",
    "HERO PRINCIPAL",
  );
});
