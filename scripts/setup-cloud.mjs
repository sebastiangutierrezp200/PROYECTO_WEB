import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const envContent = readFileSync(".env.local", "utf8");
const getEnv = (key) => {
  const match = envContent.match(new RegExp(`^${key}=(.*)$`, "m"));
  return match ? match[1].trim() : "";
};

const url = getEnv("NEXT_PUBLIC_SUPABASE_URL");
const serviceKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");

if (!url || !serviceKey) {
  console.error("Error: Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local");
  process.exit(1);
}

const db = createClient(url, serviceKey, {
  auth: { persistSession: false },
});

const email = process.argv[2] || "admin@leymar.local";
const password = process.argv[3] || randomBytes(16).toString("base64url");

const { data: users, error: listError } = await db.auth.admin.listUsers();
if (listError) {
  console.error("Error al consultar usuarios en Supabase:", listError.message);
  process.exit(1);
}

let user = users.users.find((u) => u.email === email);
if (!user) {
  const { data, error } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) {
    console.error("Error creando usuario:", error.message);
    process.exit(1);
  }
  user = data.user;
  console.log(`✓ Usuario creado: ${email}`);
} else {
  if (process.argv[3]) {
    await db.auth.admin.updateUserById(user.id, { password, email_confirm: true });
    console.log(`✓ Contraseña actualizada para: ${email}`);
  } else {
    console.log(`✓ Usuario ya existente: ${email}`);
  }
}

mkdirSync(".local", { recursive: true });
writeFileSync(
  ".local/ACCESO-ADMIN.txt",
  `LEYMAR · Acceso Administrador\n\nURL: http://127.0.0.1:3000/admin\nCorreo: ${email}\nContraseña: ${password}\n`,
);

const { error: profileError } = await db.from("profiles").upsert({
  id: user.id,
  display_name: "Administrador LEYMAR",
  role: "super_admin",
});

if (profileError) {
  console.error("Error asignando rol super_admin en tabla profiles:", profileError.message);
  process.exit(1);
}

console.log("✓ Superadministrador configurado con éxito.");
console.log(`----------------------------------------`);
console.log(`URL de Acceso: http://localhost:3000/admin`);
console.log(`Correo:        ${email}`);
console.log(`Contraseña:    ${password}`);
console.log(`----------------------------------------`);
