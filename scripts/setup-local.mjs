import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Local-only bootstrap. Never print keys/passwords or overwrite an existing admin password.
const status = JSON.parse(
  execFileSync(
    process.execPath,
    ["node_modules/supabase/dist/supabase.js", "status", "-o", "json"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
  ),
);
const url = status.API_URL;
if (!/^http:\/\/(127\.0\.0\.1|localhost):56321$/.test(url || ""))
  throw new Error("Expected LEYMAR local API on port 56321.");
mkdirSync(".local", { recursive: true });
const env = {
  NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:3000",
  NEXT_PUBLIC_SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: status.ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: status.SERVICE_ROLE_KEY,
  RATE_LIMIT_SECRET: randomBytes(32).toString("hex"),
};
if (existsSync(".env.local")) {
  const previous = readFileSync(".env.local", "utf8");
  if (!previous.includes(`NEXT_PUBLIC_SUPABASE_URL=${url}`))
    throw new Error(
      "Existing .env.local belongs to another configuration; refusing to replace it.",
    );
} else
  writeFileSync(
    ".env.local",
    Object.entries(env)
      .map(([k, v]) => `${k}=${v}`)
      .join("\n") + "\n",
  );
const db = createClient(url, status.SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const email = "admin@leymar.local";
const { data: users, error: listError } = await db.auth.admin.listUsers();
if (listError) throw listError;
let user = users.users.find((u) => u.email === email);
if (!user) {
  const password = randomBytes(24).toString("base64url");
  const { data, error } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  user = data.user;
  writeFileSync(
    ".local/admin-access.json",
    JSON.stringify(
      { email, password, url: "http://127.0.0.1:3000/admin" },
      null,
      2,
    ),
  );
  writeFileSync(
    ".local/ACCESO-ADMIN.txt",
    `LEYMAR · Administrador local\n\nURL: http://127.0.0.1:3000/admin\nCorreo: ${email}\nContraseña: ${password}\n\nSolo desarrollo local. Este archivo no se versiona.\n`,
  );
}
const { error } = await db
  .from("profiles")
  .upsert({
    id: user.id,
    display_name: "Administrador LEYMAR",
    role: "super_admin",
  });
if (error) throw error;
console.log(
  "Supabase local conectado. Superadministrador preparado. Acceso privado en .local/ACCESO-ADMIN.txt",
);
