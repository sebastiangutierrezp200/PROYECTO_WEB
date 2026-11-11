import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolvePublicRoute, findPageBySlug } from "../lib/routing";
import { getPublicContentFromStore } from "../lib/demo-db";

describe("Public route resolution", () => {
  const data = getPublicContentFromStore();

  it("resolves /leymar, uppercase /LEYMAR, and common Leymar aliases without 404", () => {
    for (const seg of ["leymar", "LEYMAR", "LeyMar", "ley-mar", "soy-leymar", "biografia", "historia", "artista"]) {
      const resolved = resolvePublicRoute([seg], data);
      assert.equal(resolved.table, "pages", `Expected pages table for ${seg}`);
      assert.ok(resolved.record, `Expected record for /${seg}`);
      assert.equal(resolved.canonicalPath, "/leymar");
    }
  });

  it("resolves locale-prefixed and mixed-case section/detail routes", () => {
    const loc = resolvePublicRoute(["en", "LEYMAR"], data);
    assert.ok(loc.record);
    assert.equal(loc.canonicalPath, "/leymar");

    const music = resolvePublicRoute(["Musica", "Corazon-En-Clave"], data);
    assert.equal(music.table, "releases");
    assert.ok(music.record);
    assert.equal(music.canonicalPath, "/musica/corazon-en-clave");
  });

  it("keeps findPageBySlug resilient while returning undefined for unknown slugs", () => {
    assert.ok(findPageBySlug(data.pages, "LEYMAR"));
    assert.equal(resolvePublicRoute(["ruta-inexistente-xyz"], data).record, undefined);
  });
});
