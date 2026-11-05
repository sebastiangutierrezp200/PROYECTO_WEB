# LEYMAR-WEB-001 — memoria de proyecto

## Contexto y decisiones (2026-10-06)

- Especificación completa conservada en `docs/project-spec.json`.
- Next.js App Router 16, React 19, TypeScript estricto, Supabase, Tailwind, componentes con Radix/CVA, Tiptap, dnd-kit, Recharts, Framer Motion y Lenis.
- Vercel es el destino solicitado; no se utiliza Sites hosting para esta aplicación.
- Portada anterior preservada y comprometida en `site/`. Nueva aplicación en la raíz; puerto 3000. Servidor anterior: 4173.
- El usuario confirmó que todavía no tiene Supabase y pidió preparar configuración y guía. No pedir credenciales en el chat ni simular una sesión administrativa.
- Semillas claramente identificadas. No inventar biografía, discografía, conciertos, retratos ni enlaces oficiales.
- Snapshots públicos separados de los borradores. Toda escritura CMS pasa por RPC autorizada y transaccional. RLS y permisos SQL bloquean tablas privadas y escrituras directas.
- Las fechas programadas se evalúan en cada lectura pública dinámica; no hace falta un cron.
- Galerías y canciones se capturan al publicar el contenedor: volver a publicar tras editar elementos.

## Fases implementadas y verificación

| Fase | Resultado | Verificación / pendiente |
| --- | --- | --- |
| LEY-001 | Bootstrap, estructura, dependencias y variables | Lint, TS y build |
| LEY-002 | Clientes Supabase, SQL, RLS, Storage, seed | Migración/seed ejecutados en PGlite; falta proyecto real |
| LEY-003 | Login/logout, roles, rutas protegidas, invitaciones | Redirecciones verificadas; Auth real pendiente |
| LEY-004 | Dashboard, CRUD, estados, snapshots, revisiones | SQL de guardado/publicación validado |
| LEY-005 | 28 tipos de bloque, edición, DnD, visibilidad y preview | Editor aislado verificado en desktop/móvil; interacción autenticada pendiente |
| LEY-006 | Media, subidas firmadas, filtros, metadatos, reemplazo/borrado | Compila; Storage real pendiente |
| LEY-007 | Releases, canciones, enlaces, letras, créditos | Snapshot de tracklist verificado en PostgreSQL |
| LEY-008 | Conciertos, fechas, entradas, agotado | Publicación SQL y frontend verificados |
| LEY-009 | Galerías, videos, prensa, testimonios | Rutas y módulos implementados |
| LEY-010 | Web azul/amarilla, menú, hero, footer y responsive | Playwright desktop/móvil; título sin recorte |
| LEY-011 | Apariencia y preview instantáneo | Controles conectados a tokens públicos |
| LEY-012 | Metadata, SEO por entidad, sitemap, robots, JSON-LD | Canonical y rutas verificados; no schema factual de demos |
| LEY-013 | Saneamiento, permisos, límites, MIME/tamaño | Pruebas de seguridad y SQL pasan |
| LEY-014 | 7 pruebas de código/SQL y 8 pruebas de navegador | Flujos Auth/Storage reales pendientes, ver docs/QA.md |
| LEY-015 | README, Supabase, Vercel y QA documentados | Código compilable; despliegue no realizado |

## Migraciones

### Identidad oficial — 2026-10-06

Logo PNG transparente aportado por el usuario, conservado en `public/brand/leymar-logo.png`. Aplicado en cabecera, tarjeta, Hero LEYMAR y pie. Paleta extraída del archivo: fucsia #FE2CFE, carbón #282829, blanco y acento rosa #F5A1FF. Tokens predeterminados y seed actualizados, decoración Isak recoloreada y modo claro con fondo rosa tenue. Continúa editable en Apariencia. Lint, TypeScript y cuatro pruebas públicas desktop/móvil verificados.

### Integración Isak — 2026-10-06

El usuario aportó `isak-nextjs.rar` y autorizó aplicar la plantilla. Se adaptó v1 a la web pública y a la vista previa del CMS: tarjeta fija, navegación vertical, tipografías originales, fondo y trazo decorativo, temas claro/oscuro, disposición móvil. Nuevos tokens editables de tarjeta/tema inicial en Apariencia. Se conservan rutas, bloques y flujos Supabase; no se copia el retrato de demostración. Recursos y mapa de edición documentados en `docs/ISAK.md`. Sin nueva migración SQL; seed actualizado. Esta implementación sustituye la preferencia visual pendiente descrita anteriormente.

### Ajuste del editor — 2026-10-06

Bloques con nombres editoriales configurables (`content.admin_label`), acciones visibles Editar/Duplicar/Ocultar/Mover/Eliminar, posición alternativa al arrastre y Hero con Cambiar video, overlay en porcentaje y altura. El renderer respeta el tipo de fondo elegido. Seed actualizado; sin cambios de esquema. Verificación SQL de guardado y publicación del orden/contenido; pruebas aisladas de interacción desktop/móvil. Las capturas visuales aportadas se mantienen como referencia: no se sustituyó la identidad de LEYMAR por el retrato de referencia ni se aplicó la composición lateral, cuya preferencia quedó consultada.

- `supabase/migrations/202610060001_initial.sql`: esquema completo, `cms_role`, `cms_write`, `public_content`, `submit_form`, políticas y buckets.
- `supabase/seed.sql`: ocho páginas y datos de demostración opcionales.
- Generador: `scripts/generate-migration.mjs` + `scripts/migration-functions.sql`; seed: `scripts/seed.ts`.
- **Ninguna migración aplicada a Supabase remoto.** No editar la migración inicial una vez aplicada por el usuario; crear incrementales.

## Límites conocidos

- Visitas: proveedor analítico no conectado, sin cifras simuladas.
- Contacto guarda mensajes; newsletter guarda/exporta suscriptores, no envía campañas.
- No hay archivos oficiales todavía. El hero usa fondo alternativo hasta seleccionar un video.
- Imágenes externas deben estar autorizadas en `next.config.ts`; Storage del proyecto se autoriza con su variable de entorno.
- Auditoría npm de producción sin avisos. Cadena de desarrollo ESLint contiene advertencias upstream documentadas en `docs/QA.md`.
- No se ha medido Lighthouse ni se han ejecutado flujos completos contra Auth/Storage reales.

## Próximos pasos que requieren datos del usuario

1. Crear Supabase siguiendo `docs/SUPABASE.md` y completar `.env.local`.
2. Aplicar migración, seed opcional y primer superadministrador.
3. Verificar el checklist conectado de `docs/QA.md`.
4. Añadir contenido real y desplegar mediante `docs/VERCEL.md`.

### Fotografía oficial — 2026-10-06

Foto transparente facilitada por el usuario añadida a `public/brand/leymar-portrait.png` y al token `sidebar_image`. La tarjeta conserva el vinilo detrás del retrato y un degradado inferior para los textos, como en la referencia. Imagen original sin modificaciones; composición mediante CSS, editable en Apariencia. Seed actualizado.

### Docker e idiomas — 2026-10-06

Supabase local levantado mediante CLI en Docker (`leymar-official`), API 56321, PostgreSQL 56322, Studio 56323 y correo local 56324; no se alteraron otros proyectos. Migraciones inicial, English y snapshots de galería aplicadas. `.env.local` conectado y superadministrador `admin@leymar.local` creado; contraseña aleatoria en `.local/ACCESO-ADMIN.txt`, excluida de Git. Login, guardado de traducción, preview privado, publicación, Storage y persistencia de contacto verificados contra Docker. Los pendientes históricos de conexión local quedan resueltos; despliegue remoto sigue pendiente.

Selector ES/EN con cookie persistente, renderizado de servidor, HTML lang, traducciones de interfaz/contenido inicial y campos English editables en bloques, entidades, ajustes y apariencia. Se mantienen URLs compartidas; fallback español para nuevo contenido sin traducción. Instrucciones en `docs/DOCKER-LOCAL.md`. Pruebas de navegador usan dos workers para evitar saturar el equipo con varios proyectos Docker en ejecución.

### Biografía oficial — 2026-10-06

Historia íntegra facilitada por Leydi Marcela Satizabal Campo incorporada en `/leymar`, en primera persona, organizada en seis bloques editables con traducción inglesa completa. Incluye identidad Ley Mar, música y DJ, fe e historia personal, servicio y valores, bienestar y «Tómate tu tiempo», y SATY PRODUCTIONS LLC (Texas, USA). Home Depot se menciona únicamente como valores con los que la artista se identifica, sin atribuir afiliación.

Resumen con retrato oficial y frase actualizados en Inicio. Contenido fuente en `lib/biography.ts`, defaults y seed sincronizados. Ambas páginas publicadas mediante `cms_write` autenticado en Docker; respaldo previo excluido de Git en `.local/biography-before.json`. La página biográfica ya no está marcada como demostración; otras colecciones mantienen contenido de ejemplo.

Validación: TypeScript, ESLint y comprobación del snapshot publicado; navegador ES/EN a 1440 y 390 px, sin desbordamiento horizontal, texto completo y home verificados. Capturas locales en `test-results/biography-*.png`. Publicación remota pendiente.

### Respaldo en GitHub — 2026-11-05

Repositorio autorizado por el usuario: https://github.com/Fabiansttok/leymarweb-admin. Rama remota principal: `main`; se conserva el historial del proyecto, la web pública, el administrador, migraciones y seed. Las contraseñas, `.env.local`, `.local`, dependencias y archivos generados permanecen excluidos. Git versiona el código y contenido inicial; los cambios posteriores del CMS guardados en PostgreSQL requieren un respaldo separado de la base de datos.
