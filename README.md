# LEYMAR Official — web y CMS

Sitio oficial editable con Next.js App Router, React, TypeScript estricto, Supabase PostgreSQL/Auth/Storage y Tailwind. El panel `/admin` incluye páginas, bloques, música, canciones, videos, conciertos, galerías, prensa, testimonios, biblioteca multimedia, menús, redes, SEO, apariencia, usuarios, mensajes y newsletter.

## Docker local y administrador

La base de datos, Auth y Storage están configurados en Docker. Acceso: `http://127.0.0.1:3000/admin`, usuario `admin@leymar.local`; contraseña en `.local/ACCESO-ADMIN.txt`. Consulta [Docker e idiomas](docs/DOCKER-LOCAL.md) para arrancar/parar servicios y editar textos ES/EN.

## Arranque local

Requiere Node.js 22.14 o superior compatible con Next.js y npm.

```powershell
npm ci
npm run db:start
# Solo en la primera instalación:
npm run db:setup-local
npm run dev
```

Abre [la web](http://localhost:3000) o [el acceso al CMS](http://localhost:3000/admin). Sin credenciales, el sitio muestra datos de demostración identificados y el acceso muestra las instrucciones de configuración. **No hay un administrador ficticio, una contraseña de prueba ni persistencia simulada.**

La portada estática original está conservada en `site/`. Es una referencia independiente y ya no es la aplicación principal. Su servidor usa el puerto 4173; la aplicación nueva usa el 3000.

## Conectar Supabase

Sigue [docs/SUPABASE.md](docs/SUPABASE.md). Incluye las variables, la migración, los buckets, el seed opcional, el primer superadministrador y las invitaciones.

Variables en `.env.local` y en Vercel:

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Origen canónico de la web, sin `/` final |
| `NEXT_PUBLIC_SUPABASE_URL` | URL pública del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Exclusivamente servidor; formularios e invitaciones |
| `RATE_LIMIT_SECRET` | Opcional, secreto independiente para hashes de límites de envío |

No subas `.env.local` a Git ni uses el prefijo `NEXT_PUBLIC_` para claves privadas.

## Editar sin código

1. Entra en `/admin` con una cuenta autorizada.
2. Abre **Inicio** para editar la portada o **Páginas** para crear páginas nuevas.
3. Añade bloques, abre su configuración, edita textos y selecciona archivos desde la biblioteca. Reordena con el asa o con el teclado (espacio, flechas, espacio).
4. **Guardar borrador** conserva la versión pública anterior. Las páginas se autoguardan cada 30 segundos si hay cambios.
5. **Vista previa** abre una vista privada del último borrador guardado, con anchos de escritorio, tablet y móvil.
6. **Publicar** crea un snapshot público. **Programar** guarda una versión que se muestra a partir de la fecha indicada. No requiere un cron: la lectura pública evalúa la fecha en PostgreSQL. La columna de estado puede seguir indicando `scheduled` hasta la siguiente edición, aunque ya sea visible.
7. **Despublicar** retira el contenido; **Archivar** lo conserva fuera de la web.
8. **Historial** permite restaurar una revisión como borrador sin cambiar lo publicado.

Música y galerías: crea primero el lanzamiento o la galería, añade sus canciones/fotografías en **Canciones** o **Fotos de galerías**, y publica después el contenedor. Al modificar canciones o fotos vuelve a publicar el lanzamiento o la galería para actualizar su snapshot.

Los bloques de discografía, conciertos, galerías, prensa y redes leen los módulos correspondientes. Los bloques de reproductor aceptan enlaces de Spotify, YouTube, Apple Music o Vimeo; los iframes se limitan a esos proveedores. El bloque HTML elimina scripts, eventos, estilos ejecutables, formularios e iframes arbitrarios.

La apariencia modifica colores, fuentes de sistema, escala tipográfica, radios, espacios, botones, logos, favicon, hero, animación, cursor opcional y pie. Los estilos explícitos de un bloque prevalecen sobre los globales. Usa el modo de fondo `video` y selecciona un archivo para reproducir video; el sonido nunca se activa solo.

## Archivos

**Media** permite subir múltiples archivos y arrastrarlos al área de subida. Las transferencias van directamente a Storage mediante URL firmada, evitando el límite del cuerpo de las funciones de Vercel. Hay búsqueda, filtro, cuadrícula/lista, copia de URL, metadatos, texto alternativo y vista del original.

Un administrador puede reemplazar un archivo por otro del mismo MIME conservando su URL. Esto afecta a las publicaciones que lo usan y puede tardar en propagarse por caché. La eliminación bloquea referencias publicadas y relaciones de galería; revisa también tus borradores antes de eliminar. Las imágenes externas para `next/image` deben estar en el host de Storage configurado o tener un patrón autorizado en `next.config.ts`.

## Roles y seguridad

- **Superadministrador:** configuración, usuarios y todos los módulos.
- **Administrador:** contenido, publicación, media, apariencia, SEO, newsletter y lectura/estado de mensajes.
- **Editor:** lectura, creación y edición de contenido; lectura y subida de media. Sin publicación, borrado, usuarios, apariencia ni datos privados.

Las páginas administrativas y las acciones comprueban usuario y rol en el servidor. RLS restringe todas las tablas. Los clientes no tienen permisos directos de escritura: `cms_write` realiza escrituras autorizadas, snapshots, revisiones y auditoría en una transacción. `public_content` entrega únicamente versiones públicas, enlaces habilitados y configuración marcada pública; nunca borradores ni mensajes.

Contacto y newsletter usan Zod, consentimiento, honeypot y un límite transaccional de cinco solicitudes por hora y origen anonimizado. El correo no se envía automáticamente: los mensajes se guardan en el inbox; newsletter administra suscriptores y exporta CSV, no campañas. En Vercel se usa su encabezado de IP confiable; localmente todos los envíos comparten el límite `local`. Para otro proxy/hosting debe adaptarse esa fuente de IP.

## Estructura

```text
app/(public)/              Sitio, páginas y detalles, renderizados en servidor
app/admin/                 Acceso, CMS protegido y creación de contraseña
app/api/                   Formularios y autorización de media
app/auth/confirm/          Verificación de invitaciones
app/preview/               Vista previa autenticada
components/admin/          Formularios, módulos, dashboard y media
components/editor/         Tiptap y editor de bloques dnd-kit
components/sections/       Renderizador público de bloques
components/site/           Header, hero, formularios y animaciones
components/ui/             Primitivas estilo shadcn, Radix y CVA
lib/actions/               Acciones autorizadas del servidor
lib/queries/               Lectura pública desacoplada
lib/supabase/              Clientes browser, servidor y servicio
lib/validators/            Validación Zod
supabase/migrations/       Esquema PostgreSQL, RLS y RPC
supabase/seed.sql           Contenido opcional de demostración
tests/                     Seguridad, PostgreSQL y navegador
docs/                      Especificación, conexión y publicación
```

## Verificación

```powershell
npm run lint
npm run typecheck
npm run test
npm run build
# Con npm run dev ejecutándose en otra terminal:
npx playwright test
```

Las pruebas SQL usan PostgreSQL embebido (PGlite) con stubs de los esquemas Auth/Storage. Ejecutan la migración y el seed reales; validan restricciones, borradores, revisiones, programación y límites. No reemplazan las pruebas contra Supabase Auth y Storage reales.

Playwright usa Edge instalado, en escritorio y móvil. Para otro entorno cambia `channel` en `playwright.config.ts` y/o instala Chromium con Playwright. Las pruebas de demostración asumen que no hay credenciales Supabase configuradas.

La migración se puede regenerar con `node scripts/generate-migration.mjs` y el seed con `npx tsx scripts/seed.ts`. Una vez aplicada en un entorno compartido, no cambies esa migración: añade una nueva migración incremental.

## Vercel

Consulta [docs/VERCEL.md](docs/VERCEL.md). El proyecto usa el preset Next.js y no necesita un servidor personalizado. Las páginas públicas son dinámicas para respetar publicaciones programadas; imágenes se optimizan con `next/image`, los videos cargan metadatos y Tiptap se carga bajo demanda. Sitemap, robots y metadata se generan con Next.js.

## Estado y límites actuales

La plantilla Isak suministrada está adaptada al proyecto: tarjeta lateral, navegación vertical, modos claro/oscuro y responsive. Configuración y procedencia en [docs/ISAK.md](docs/ISAK.md). Los campos nuevos se editan en Apariencia y siguen guardándose en Supabase.

En Inicio → Editar, cada bloque muestra su nombre y las acciones Editar, Duplicar, Ocultar, Mover y Eliminar. Puedes arrastrar el asa o elegir una posición. El Hero permite seleccionar video/imagen, cambiar títulos y enlaces, ajustar el overlay en porcentaje y definir la altura. Guarda el borrador y publica para actualizar el contenido público; los cambios del borrador permanecen separados de la versión publicada.

La aplicación está conectada a Supabase local en Docker, con administrador real. **No se ha creado un proyecto Supabase remoto ni desplegado en Vercel**. Faltan el video, las fotografías, las canciones, las fechas y los enlaces oficiales. No se inventaron datos de Leymar.

El dashboard muestra recuentos reales de la base de datos. Las visitas indican «Analítica no conectada» hasta conectar un proveedor. No se han medido puntuaciones Lighthouse y no se garantiza un objetivo sin el contenido final. La conexión Auth/Storage, las invitaciones, la edición completa autenticada y el despliegue deben verificarse con la cuenta real según [docs/QA.md](docs/QA.md).

Decisiones y avances: [PROJECT_MEMORY.md](PROJECT_MEMORY.md).
