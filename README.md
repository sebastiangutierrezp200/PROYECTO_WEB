# Leymar Web Oficial — Sitio Web y Studio CMS

Plataforma web oficial de **Leymar** desarrollada con **Next.js 16 (App Router)** y **React 19**. Incluye el sitio público y el panel administrativo **Studio CMS** (`/admin`) para gestionar contenido, biblioteca multimedia (imágenes, audio, video y documentos) y publicación en la galería oficial.

---

## Requisitos previos

- **Node.js** 20 o superior (recomendado **Node.js 22.x**)
- **npm**

---

## Inicio rápido en local (sin base de datos externa)

El proyecto funciona **listo para usarse en local** nada más clonarlo, sin necesidad de Docker ni servicios externos obligatorios.

### 1. Clonar el repositorio e instalar dependencias

```bash
git clone https://github.com/Fabiansttok/leymarweb-admin.git
cd leymarweb-admin
npm install
```

### 2. Configurar variables de entorno

Copia la plantilla `.env.example` a `.env.local`:

- **Bash / macOS / Linux:**
  ```bash
  cp .env.example .env.local
  ```
- **PowerShell (Windows):**
  ```powershell
  Copy-Item .env.example .env.local
  ```

> Por defecto puedes dejar `BLOB_READ_WRITE_TOKEN` y las variables de Supabase vacías para trabajar en **Modo Local Standalone**. Se recomienda definir `NEXT_PUBLIC_SITE_URL=http://localhost:3000` y una clave aleatoria en `RATE_LIMIT_SECRET`.

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

Abre en tu navegador:
- **Sitio público:** `http://localhost:3000`
- **Panel administrativo (Studio CMS):** `http://localhost:3000/admin` (redirige a `/admin/login` si aún no has iniciado sesión)

---

## Acceso al Panel Administrativo (`/admin`)

El acceso de Studio Admin viene preconfigurado para pruebas y operación inmediata:

- **URL:** `/admin/login`
- **Correo por defecto:** `admin@leymar.com` (también acepta `admin@leymar.local`, `leymar@studio.com`, `leymar@oficial.com`)
- **Contraseña por defecto:** `LeymarAdmin2026!`
- **Credenciales propias (recomendado en producción):** define `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `.env.local` o en las variables de entorno de Vercel (y opcionalmente `DISABLE_DEMO_ADMIN_LOGIN=true` para desactivar el acceso de demostración).

Desde `/admin` y `/admin/media` puedes:
- Subir imágenes, audios, videos y documentos.
- Publicar o despublicar elementos hacia la galería oficial web.
- Eliminar archivos y actualizar metadatos en tiempo real.

---

## Modos de persistencia y almacenamiento

El adaptador de datos (`lib/demo-db.ts`) selecciona automáticamente el backend según las variables de entorno configuradas:

### 1. Modo Local Standalone (por defecto)
- No requiere tokens ni base de datos externa.
- El estado del CMS se guarda en el directorio local `.cms-data/` (ignorado por Git).
- Los archivos multimedia incluidos por defecto residen en `public/fotos/`, `public/videos/`, `public/audio/` y `public/brand/`.

### 2. Modo Vercel Blob (recomendado para producción en Vercel)
- Actívalo configurando `BLOB_READ_WRITE_TOKEN` (se genera automáticamente al vincular un **Vercel Blob Store** en el proyecto de Vercel).
- El estado del CMS se persiste de forma centralizada en Vercel Blob (`state/cms-store.json`) y las cargas/eliminaciones de medios en `/admin/media` se sincronizan directamente con Vercel Blob (`addRandomSuffix: false`, `allowOverwrite: true`).
- Opcionalmente puedes indicar `BLOB_BASE_URL` o `NEXT_PUBLIC_BLOB_BASE_URL`; si se omiten, la URL pública del CDN se deriva automáticamente del identificador contenido en `BLOB_READ_WRITE_TOKEN`.

### 3. Modo Supabase (opcional)
- Si defines `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `NEXT_PUBLIC_SUPABASE_ANON_KEY`) y `SUPABASE_SERVICE_ROLE_KEY`, puedes conectar PostgreSQL, Auth y Storage de Supabase.
- Consulta [docs/SUPABASE.md](docs/SUPABASE.md) para ver el esquema SQL y la configuración de políticas/buckets.

---

## Comandos disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo en `0.0.0.0:3000` (`next dev --webpack`). |
| `npm run build` | Ejecuta `scripts/generate-audio.mjs` para preparar audios WAV de vista previa y compila el proyecto para producción (`next build --webpack`). |
| `npm run start` | Inicia la aplicación ya compilada (`next start`). |
| `npm run typecheck` | Valida tipos de TypeScript sin emitir archivos (`tsc --noEmit`). |
| `npm run lint` | Ejecuta ESLint sobre el código. |
| `npm run test` | Ejecuta las pruebas con `tsx --test tests/*.test.ts`. |

---

## Despliegue en Vercel

Consulta la guía paso a paso en [docs/VERCEL.md](docs/VERCEL.md) para importar el repositorio en Vercel, vincular **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`) y verificar variables de entorno antes de publicar.

---

## Estructura del proyecto

- `app/` — Rutas App Router (sitio público, `/admin`, `/admin/login`, `/admin/media` y endpoints API).
- `components/` — Componentes de interfaz pública y del Studio CMS (`components/admin/login-form.tsx`, etc.).
- `lib/` — Utilidades de servidor, autenticación (`lib/auth.ts`, `lib/actions/auth.ts`) y capa de almacenamiento/CMS (`lib/demo-db.ts`).
- `public/` — Recursos multimedia estáticos incluidos (`fotos/`, `videos/`, `audio/`, `brand/`, `template/isak/`).
- `scripts/` — Scripts de compilación (`generate-audio.mjs`).
- `docs/` — Documentación de despliegue ([VERCEL.md](docs/VERCEL.md)) y Supabase opcional ([SUPABASE.md](docs/SUPABASE.md)).
- `tests/` — Pruebas automatizadas.
