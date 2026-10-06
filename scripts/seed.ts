import { writeFileSync } from "node:fs";
import { demoData } from "../lib/demo";
const quote = (value: unknown) =>
  `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`;
let sql =
  "-- Optional demonstration content. Do not run on an existing production content database.\n";
for (const [table, records] of Object.entries(demoData)) {
  if (["navigation_items", "site_settings", "theme_settings"].includes(table))
    continue;
  for (const row of records) {
    if (!row.id) continue;
    const payload = { ...row };
    delete payload.tracks;
    delete payload.items;
    const fields = Object.keys(payload);
    sql += `insert into public.${table} (${fields.join(",")},published_data) select ${fields.map((k) => `r.${k}`).join(",")},${quote(row)} from jsonb_populate_record(null::public.${table},${quote(payload)}) r on conflict(id) do nothing;\n`;
  }
}
const theme = demoData.theme_settings[0];
sql += `insert into theme_settings(id,name,tokens,is_active) values('${theme.id}','LEYMAR',${quote(theme.tokens)},true) on conflict(id) do nothing;\n`;
for (const s of demoData.site_settings)
  sql += `insert into site_settings(key,value,is_public) values('${s.key}',${quote(s.value)},true) on conflict(key) do nothing;\n`;
sql += `insert into navigation_menus(id,name,location) values('60000000-0000-4000-8000-000000000001','Principal','header') on conflict(id) do nothing;\n`;
demoData.navigation_items.forEach((n, i) => {
  sql += `insert into navigation_items(id,menu_id,label,url,target,position,enabled) values('61000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}','60000000-0000-4000-8000-000000000001','${n.label}','${n.url}','_self',${i},true) on conflict(id) do nothing;\n`;
});
writeFileSync("supabase/seed.sql", sql);
