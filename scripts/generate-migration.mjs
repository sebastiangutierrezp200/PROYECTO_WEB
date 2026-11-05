import fs from "node:fs";
const spec = JSON.parse(fs.readFileSync("docs/project-spec.json", "utf8"));
const tables = spec.database.tables;
tables.testimonials = [
  "id uuid",
  "title text",
  "author text",
  "quote text",
  "position integer",
  "status text",
];
const published = [
  "pages",
  "releases",
  "videos",
  "events",
  "galleries",
  "press_items",
  "testimonials",
];
const extras = {
  pages: ["sections jsonb"],
  releases: ["amazon_music_url text", "position integer"],
  tracks: ["credits_text text"],
  profiles: [],
  site_settings: ["is_public boolean"],
};
let sql = `-- LEYMAR schema. Generated from docs/project-spec.json plus CMS publication guarantees.\ncreate extension if not exists pgcrypto;\n`;
for (const [table, fields] of Object.entries(tables)) {
  const cols = new Map(
    fields.map((s) => {
      const [name, type] = s.split(" ");
      return [name, type];
    }),
  );
  for (const s of extras[table] || []) {
    const [n, t] = s.split(" ");
    cols.set(n, t);
  }
  if (published.includes(table)) {
    for (const s of [
      "published_data jsonb",
      "scheduled_data jsonb",
      "scheduled_at timestamptz",
      "published_at timestamptz",
      "seo_title text",
      "seo_description text",
      "og_image text",
      "is_demo boolean",
    ]) {
      const [n, t] = s.split(" ");
      cols.set(n, t);
    }
  }
  cols.set("created_at", "timestamptz");
  cols.set("updated_at", "timestamptz");
  sql +=
    `create table public.${table} (\n` +
    [...cols]
      .map(([n, t]) => {
        if (n === "id")
          return table === "profiles"
            ? " id uuid primary key references auth.users(id) on delete cascade"
            : " id uuid primary key default gen_random_uuid()";
        let c = ` ${n} ${t}`;
        if (["created_at", "updated_at"].includes(n))
          c += " not null default now()";
        if (
          n === "slug" ||
          (table === "site_settings" && n === "key") ||
          (table === "newsletter_subscribers" && n === "email") ||
          (table === "redirects" && n === "source_path")
        )
          c += " unique";
        if (n === "status" && published.includes(table))
          c +=
            " not null default 'draft' check(status in ('draft','published','scheduled','archived'))";
        if (n === "role")
          c +=
            " not null default 'editor' check(role in ('editor','admin','super_admin'))";
        if (n === "sections") c += " not null default '[]'::jsonb";
        if (n === "enabled") c += " not null default true";
        if (n === "position") c += " not null default 0";
        if (
          n === "is_public" ||
          n === "is_demo" ||
          n === "featured" ||
          n === "sold_out"
        )
          c += " not null default false";
        return c;
      })
      .join(",\n") +
    "\n);\n";
}
sql += `alter table public.page_sections add constraint sections_page foreign key(page_id) references public.pages(id) on delete cascade;
alter table public.page_revisions add constraint revisions_page foreign key(page_id) references public.pages(id) on delete cascade;
alter table public.tracks add constraint tracks_release foreign key(release_id) references public.releases(id) on delete cascade;
alter table public.gallery_items add constraint items_gallery foreign key(gallery_id) references public.galleries(id) on delete cascade;
alter table public.gallery_items add constraint items_media foreign key(media_id) references public.media(id) on delete restrict;
alter table public.navigation_items add constraint items_menu foreign key(menu_id) references public.navigation_menus(id) on delete cascade;
alter table public.navigation_items add constraint items_parent foreign key(parent_id) references public.navigation_items(id) on delete set null;
create unique index one_active_theme on public.theme_settings(is_active) where is_active=true;
create index sections_order on public.page_sections(page_id,position);
create index revisions_history on public.page_revisions(page_id,created_at desc);
create index events_date on public.events(start_at);
create index activity_date on public.activity_logs(created_at desc);
create unique index media_unique_path on public.media(storage_path) where storage_path is not null;
create table public.form_rate_limits (key text primary key, hits integer not null, window_start timestamptz not null);
create or replace function public.cms_role() returns text language sql stable security definer set search_path=public as $$select role from profiles where id=auth.uid()$$;
revoke all on function public.cms_role() from public;
grant execute on function public.cms_role() to authenticated;
`;
for (const table of [...Object.keys(tables), "form_rate_limits"]) {
  sql += `alter table public.${table} enable row level security;\nrevoke all on public.${table} from anon, authenticated;\ngrant select on public.${table} to authenticated;\ngrant all on public.${table} to service_role;\n`;
  let condition = "public.cms_role() in ('editor','admin','super_admin')";
  if (
    [
      "contact_messages",
      "newsletter_subscribers",
      "activity_logs",
      "site_settings",
      "theme_settings",
    ].includes(table)
  )
    condition = "public.cms_role() in ('admin','super_admin')";
  if (table === "profiles")
    condition = "id=auth.uid() or public.cms_role()='super_admin'";
  if (table === "form_rate_limits") condition = "false";
  sql += `create policy cms_read on public.${table} for select to authenticated using (${condition});\n`;
}
sql += fs.readFileSync("scripts/migration-functions.sql", "utf8");
fs.writeFileSync("supabase/migrations/202610060001_initial.sql", sql);
