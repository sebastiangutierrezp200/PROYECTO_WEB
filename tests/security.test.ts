import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { can } from "../lib/permissions";
import { contactSchema, validateEntity } from "../lib/validators";
import { cleanHtml } from "../lib/utils/sanitize";
import { safeUrl } from "../lib/utils";
import { embedUrl } from "../components/site/embed";
describe("Security boundaries", () => {
  it("accepts nullable optional fields returned by PostgreSQL", () => {
    assert.doesNotThrow(() =>
      validateEntity("pages", {
        title: "Página",
        slug: "pagina",
        template: null,
        og_image: null,
        seo_title: null,
        seo_description: null,
        sections: [],
      }),
    );
    assert.doesNotThrow(() =>
      validateEntity("music", {
        title: "Demo",
        release_type: null,
        spotify_url: null,
        cover_url: null,
        release_date: null,
      }),
    );
  });
  it("editors cannot publish, access inbox, or elevate roles", () => {
    assert.equal(can("editor", "content", "publish"), false);
    assert.equal(can("editor", "messages"), false);
    assert.equal(can("admin", "users", "update"), false);
    assert.equal(can("super_admin", "users", "update"), true);
  });
  it("removes executable HTML and dangerous URLs", () => {
    const html = cleanHtml(
      '<script>alert(1)</script><p onclick="alert(1)">Hola<img src=x onerror=alert(1)><a href="javascript:alert(1)">link</a></p>',
    );
    assert.equal(html.includes("script"), false);
    assert.equal(html.includes("onclick"), false);
    assert.equal(html.includes("onerror"), false);
    assert.equal(html.includes("javascript:"), false);
    assert.equal(safeUrl("//evil.example"), "");
    assert.equal(safeUrl("javascript:alert(1)"), "");
    assert.equal(safeUrl("/\\evil.example"), "");
  });
  it("allowlists embed providers", () => {
    assert.equal(embedUrl("https://evil.example/video"), "");
    assert.equal(
      embedUrl("https://www.youtube.com/watch?v=abcdefghijk"),
      "https://www.youtube-nocookie.com/embed/abcdefghijk",
    );
  });
  it("validates contact consent and required fields", () => {
    assert.equal(
      contactSchema.safeParse({
        name: "Ana",
        email: "ana@example.com",
        subject: "Evento",
        message: "Quiero contactar con Leymar.",
        consent: false,
      }).success,
      false,
    );
  });
  it("strips publication snapshots and prevents unsafe content destinations", () => {
    const data = validateEntity("pages", {
      title: "Página",
      sections: [],
      published_data: { title: "Bypass" },
      role: "super_admin",
    });
    assert.equal("published_data" in data, false);
    assert.equal("role" in data, false);
    assert.throws(() =>
      validateEntity("music", {
        title: "Demo",
        spotify_url: "javascript:alert(1)",
      }),
    );
  });
});
