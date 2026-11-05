import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { homeSections } from "../lib/demo";
import { moveBlock } from "../lib/blocks";
import { validateEntity } from "../lib/validators";
import type { PageData } from "../types/cms";
test("PostgreSQL: migration, role restrictions, atomic publishing, revisions, scheduling and forms", async (t) => {
  const db = new PGlite();
  t.after(async () => {
    await db.close();
  });
  await db.exec(
    `create role anon; create role authenticated; create role service_role; create schema auth; create schema storage; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$; grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); create table storage.objects(id uuid primary key,bucket_id text,name text); alter table storage.objects enable row level security; create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;`,
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610060001_initial.sql",
      "utf8",
    ).replace("create extension if not exists pgcrypto;", ""),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610060002_english_content.sql",
      "utf8",
    ),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610060003_gallery_english_snapshot.sql",
      "utf8",
    ),
  );
  await db.exec(readFileSync("supabase/seed.sql", "utf8"));
  const superId = "90000000-0000-4000-8000-000000000001",
    editorId = "90000000-0000-4000-8000-000000000002",
    adminId = "90000000-0000-4000-8000-000000000003";
  await db.exec(
    `insert into auth.users(id) values('${superId}'),('${editorId}'),('${adminId}');insert into profiles(id,role) values('${superId}','super_admin'),('${editorId}','editor'),('${adminId}','admin');`,
  );
  const as = async (id: string) => {
    await db.exec(
      `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`,
    );
  };
  const write = async (table: string, data: unknown, mode = "save") =>
    (
      await db.query<{ cms_write: string }>(
        "select cms_write($1,$2::jsonb,$3)",
        [table, JSON.stringify(data), mode],
      )
    ).rows[0].cms_write;
  const published = async () =>
    (
      await db.query<{
        public_content: Record<string, { id: string; title: string }[]>;
      }>("select public_content()")
    ).rows[0].public_content;
  await as(superId);
  const editorPage = await write(
    "pages",
    {
      title: "Editor roundtrip",
      slug: "editor-roundtrip",
      sections: homeSections,
    },
    "publish",
  );
  const edited = moveBlock(structuredClone(homeSections), "hero", 2);
  edited[2].content.title = "Título editado desde CMS";
  edited[2].styles.overlay = 0.65;
  edited[2].styles.height = "100vh";
  edited[0].enabled = false;
  const editorPayload = validateEntity("pages", {
    id: editorPage,
    title: "Editor roundtrip",
    slug: "editor-roundtrip",
    sections: edited,
  });
  await write("pages", editorPayload);
  const readPublishedPage = async () =>
    (
      await db.query<{ public_content: { pages: PageData[] } }>(
        "select public_content()",
      )
    ).rows[0].public_content.pages.find((p) => p.id === editorPage)!;
  assert.equal((await readPublishedPage()).sections[0].content.title, "LEYMAR");
  const saved = (
    await db.query<{ sections: PageData["sections"] }>(
      "select sections from pages where id=$1",
      [editorPage],
    )
  ).rows[0].sections;
  assert.deepEqual(saved, edited);
  const sectionRows = (
    await db.query<{
      type: string;
      position: number;
      styles: { overlay?: number };
    }>(
      "select type,position,styles from page_sections where page_id=$1 order by position",
      [editorPage],
    )
  ).rows;
  assert.equal(sectionRows[2].type, "hero_video");
  assert.equal(sectionRows[2].styles.overlay, 0.65);
  await write("pages", editorPayload, "publish");
  assert.deepEqual((await readPublishedPage()).sections, edited);
  const pageId = await write(
    "pages",
    { title: "Original", slug: "test-page", sections: [] },
    "publish",
  );
  await write("pages", { id: pageId, title: "Private draft", sections: [] });
  assert.equal(
    (await published()).pages.find((p) => p.id === pageId)?.title,
    "Original",
  );
  const releaseId = await write("releases", {
    title: "Release QA",
    slug: "qa-release",
    release_type: "single",
  });
  await write("tracks", {
    release_id: releaseId,
    title: "Track QA",
    track_number: 1,
  });
  await write("releases", { id: releaseId }, "publish");
  const released = (
    await db.query<{
      public_content: {
        releases: { id: string; tracks: { title: string }[] }[];
      };
    }>("select public_content()")
  ).rows[0].public_content.releases.find((r) => r.id === releaseId);
  assert.equal(released?.tracks[0]?.title, "Track QA");
  const eventId = await write(
    "events",
    {
      title: "Event QA",
      slug: "qa-event",
      start_at: "2030-01-01T20:00:00Z",
      venue: "Test fixture",
    },
    "publish",
  );
  assert.equal(
    (await published()).events.some((e) => e.id === eventId),
    true,
  );
  const revisions = await db.query(
    "select * from page_revisions where page_id=$1",
    [pageId],
  );
  assert.equal(revisions.rows.length, 2);
  await as(editorId);
  await write("pages", { id: pageId, title: "Editor draft", sections: [] });
  await assert.rejects(
    () =>
      write(
        "pages",
        { id: pageId, title: "Forbidden", sections: [] },
        "publish",
      ),
    /Editor cannot/,
  );
  await assert.rejects(
    () => write("profiles", { id: editorId, role: "super_admin" }),
    /Super admin/,
  );
  await assert.rejects(
    () =>
      db.query("update pages set published_data='{}' where id=$1", [pageId]),
    /permission denied/,
  );
  await as(superId);
  await write(
    "pages",
    {
      id: pageId,
      title: "Scheduled",
      sections: [],
      scheduled_at: new Date(Date.now() + 3600000).toISOString(),
    },
    "schedule",
  );
  await as(editorId);
  await write("pages", {
    id: pageId,
    scheduled_at: "2020-01-01T00:00:00Z",
    published_data: { title: "Bypass" },
  });
  assert.equal(
    (await published()).pages.find((p) => p.id === pageId)?.title,
    "Original",
  );
  await as(superId);
  assert.equal(
    (await published()).pages.find((p) => p.id === pageId)?.title,
    "Original",
  );
  await db.exec("reset role");
  await db.query(
    "update pages set scheduled_at=now()-interval '1 minute' where id=$1",
    [pageId],
  );
  assert.equal(
    (await published()).pages.find((p) => p.id === pageId)?.title,
    "Scheduled",
  );
  await as(superId);
  await write("pages", { id: pageId }, "unpublish");
  assert.equal(
    (await published()).pages.some((p) => p.id === pageId),
    false,
  );
  await db.exec("reset role;set role anon");
  await assert.rejects(
    () => db.query("select * from contact_messages"),
    /permission denied/,
  );
  await assert.rejects(
    () => db.query("select * from pages"),
    /permission denied/,
  );
  await assert.rejects(
    () => db.query("select cms_write('pages','{}','save')"),
    /permission denied/,
  );
  await assert.rejects(
    () =>
      db.query("select submit_form('contact','{}','abcdefghijklmnopqrstuv')"),
    /permission denied/,
  );
  await db.exec("reset role;set role service_role");
  const message = {
    name: "QA",
    email: "qa@example.com",
    subject: "Test",
    message: "Mensaje de prueba",
  };
  for (let i = 0; i < 5; i++)
    await db.query("select submit_form($1,$2::jsonb,$3)", [
      "contact",
      JSON.stringify(message),
      "012345678901234567890123456789",
    ]);
  await assert.rejects(
    () =>
      db.query("select submit_form($1,$2::jsonb,$3)", [
        "contact",
        JSON.stringify(message),
        "012345678901234567890123456789",
      ]),
    /RATE_LIMIT/,
  );
  await db.exec("reset role");
  const received = await db.query<{ count: number }>(
    "select count(*)::int as count from contact_messages",
  );
  assert.equal(received.rows[0].count, 5);
});
