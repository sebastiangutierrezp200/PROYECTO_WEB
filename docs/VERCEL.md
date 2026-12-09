# Despliegue en Vercel (Producción)

Esta guía explica cómo desplegar el proyecto en **Vercel** manteniendo funcional el sitio público y el panel **Studio CMS** (`/admin`, subida/publicación/eliminación de archivos en `/admin/media`).

---

## 1. Importar el repositorio

1. Entra al dashboard de Vercel e importa el repositorio desde GitHub (`Fabiansttok/leymarweb-admin` o el fork correspondiente).
2. Verifica la configuración del proyecto:
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `.`
   - **Build Command:** `npm run build` (ejecuta `node scripts/generate-audio.mjs && next build --webpack`)
   - **Node.js Version:** `22.x`

---

## 2. Configurar Vercel Blob (Almacenamiento de medios y estado CMS)

Como el sistema de archivos de las funciones serverless en Vercel es efímero, la persistencia en producción utiliza **Vercel Blob**:

1. En tu proyecto de Vercel, abre la pestaña **Storage**.
2. Crea un nuevo **Blob Store** (acceso público para servir las fotos, audios, videos y estado del CMS) y conéctalo al proyecto (`Production`, `Preview` y `Development` si deseas compartirlo).
3. Al conectarlo, Vercel inyectará automáticamente la variable de entorno:
   - `BLOB_READ_WRITE_TOKEN`
4. Si en el futuro cambias de store o deseas fijar explícitamente el dominio del CDN, también puedes configurar opcionalmente `BLOB_BASE_URL` o `NEXT_PUBLIC_BLOB_BASE_URL`. De lo contrario, el adaptador (`lib/demo-db.ts`) deriva automáticamente la URL base a partir de `BLOB_READ_WRITE_TOKEN`.

---

## 3. Variables de entorno recomendadas en Vercel

En **Project Settings -> Environment Variables** asegúrate de tener:

| Variable | Requerida | Descripción |
| :--- | :---: | :--- |
| `BLOB_READ_WRITE_TOKEN` | Sí (para persistencia en producción) | Generada automáticamente al conectar Vercel Blob. Permite leer/escribir `state/cms-store.json` y los archivos multimedia de `/admin/media`. |
| `NEXT_PUBLIC_SITE_URL` | Recomendada | URL pública final del sitio en producción (por ejemplo `https://tu-proyecto.vercel.app` o tu dominio personalizado, sin `/` final). |
| `RATE_LIMIT_SECRET` | Recomendada | Cadena aleatoria segura para proteger el rate limiting en rutas sensibles. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Recomendada en producción | Credenciales propias del administrador para `/admin/login`. Opcional: define `DISABLE_DEMO_ADMIN_LOGIN=true` para desactivar los accesos de demostración. |
| `BLOB_BASE_URL` | Opcional | URL base explícita del CDN de Vercel Blob si no se desea derivarla del token. |

> Si además deseas conectar PostgreSQL, Auth y Storage de **Supabase**, agrega `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `NEXT_PUBLIC_SUPABASE_ANON_KEY`) y `SUPABASE_SERVICE_ROLE_KEY` siguiendo [docs/SUPABASE.md](SUPABASE.md). No es necesario para que el sitio y el panel admin funcionen con Vercel Blob.

---

## 4. Desplegar como propietario en Vercel (si el último commit es de otro colaborador)

Por seguridad, cuando un proyecto en Vercel (como `leymarweb-admin`) está conectado a GitHub y el último commit en `main` pertenece a un colaborador que no forma parte del equipo de Vercel del propietario, Vercel bloquea el despliegue automático hasta confirmar permisos:

- **Si el propietario (`Fabiansttok`) quiere desplegar directamente con su cuenta de administrador (sin dar acceso de deploy a terceros):**
  1. Actualiza tu copia local con los cambios actuales:
     ```bash
     git checkout main
     git pull origin main
     ```
  2. Crea un nuevo commit en `main` con tu propia cuenta autorizada y súbelo (o despliega directo desde el dashboard de Vercel / `npx vercel --prod`):
     ```bash
     git commit --allow-empty -m "Despliegue de producción autorizado"
     git push origin main
     ```
  3. Vercel detectará el nuevo commit autorizado y desplegará automáticamente la versión actual en producción.
- **Si otro colaborador sí debe poder disparar deploys:** el propietario debe invitar su cuenta al equipo de Vercel desde **Team / Project Settings → Members** con permiso de despliegue (y el colaborador vincular su cuenta de GitHub en Vercel). Nunca se debe suplantar el autor de un commit para evitar el bloqueo.

---

## 5. Verificar en producción

1. Visita `/` y `/leymar` para comprobar el sitio público.
2. Entra a `/admin/login` con `ADMIN_EMAIL` / `ADMIN_PASSWORD` (o por defecto `admin@leymar.com` y `LeymarAdmin2026!` si no definiste variables propias).
3. Prueba subir, publicar y eliminar un archivo en `/admin/media` para confirmar que `BLOB_READ_WRITE_TOKEN` tiene permisos de lectura y escritura correctos.
