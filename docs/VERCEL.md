# Publicar en Vercel

1. Sube este repositorio a tu Git remoto cuando estés listo.
2. Importa el repositorio en Vercel y selecciona el preset **Next.js**.
3. Usa la raíz del repositorio, no `site/`.
4. Node.js: 22.x o una versión compatible superior. Instalación: `npm ci`. Build: `npm run build`.
5. Configura las variables de `.env.example` en el entorno correspondiente. Usa la URL de producción sin `/` final para `NEXT_PUBLIC_SITE_URL`.
6. Aplica primero la migración de Supabase y crea el superadministrador.
7. Publica y configura los orígenes permitidos en Supabase Auth. Ajusta Site URL y la plantilla de invitación.
8. Verifica el checklist de `QA.md` con el dominio real.

No hay servicios de Node persistentes ni escrituras al disco local en producción. Las subidas grandes van directo a Storage con autorización firmada. Las solicitudes de formularios pasan por el servidor y su límite de envío usa el encabezado de IP de Vercel.

`NEXT_PUBLIC_*` queda incorporado en el build: cambiar esos valores requiere volver a desplegar. No habilites una publicación real con el seed sin revisar los avisos de demostración y reemplazar el contenido.

Para las visitas, activa Vercel Analytics si deseas métricas; este proyecto no inventa ni almacena eventos de analítica. Los campos Open Graph usan imágenes que tú selecciones; no se generaron retratos ni portadas ficticias de la artista.
