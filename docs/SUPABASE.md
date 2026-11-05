# Configuración de Supabase

La instalación local Docker ya está preparada: ver [DOCKER-LOCAL.md](DOCKER-LOCAL.md). Esta guía describe la configuración de un proyecto remoto.

## 1. Crear el proyecto

En Supabase crea un proyecto PostgreSQL. Guarda la contraseña de la base de datos en tu gestor de contraseñas. En **Project Settings → API** copia la URL y la clave publicable. La clave `service_role` es privada y solo debe usarse desde el servidor.

Completa `.env.local` a partir de `.env.example`. No pegues claves privadas en chats ni en archivos versionados. Usa `NEXT_PUBLIC_SITE_URL=http://localhost:3000` localmente y la URL de Vercel en producción.

## 2. Migración

En un proyecto vacío, abre el **SQL Editor** y ejecuta completo:

Todos los archivos de `supabase/migrations/` en orden, empezando por `202610060001_initial.sql`.

Después, si deseas ver la demostración, ejecuta:

`supabase/seed.sql`

El seed crea ocho páginas, enlaces de navegación, el tema fucsia/negro y registros identificados como demostración. No crea usuarios, eventos ficticios ni enlaces musicales reales.

Alternativa con Supabase CLI ya instalado:

```sh
supabase login
supabase link --project-ref TU_PROJECT_REF
supabase db push
```

El archivo de configuración de este repositorio sirve para desarrollo local; confirma siempre el proyecto enlazado antes de aplicar migraciones remotas. Aplica el seed por separado y solo si corresponde.

La migración crea buckets públicos `images`, `videos`, `audio`, `documents`, con límites y MIME permitidos. Los archivos son públicos por requisito; no subas documentos privados. Solo usuarios autorizados pueden subir o administrar archivos.

## 3. Primer superadministrador

En **Authentication → Users**, crea tu usuario con correo y contraseña segura. Confirma el correo según tu flujo y copia su UUID. En SQL Editor ejecuta, sustituyendo el UUID y el nombre:

```sql
insert into public.profiles (id, display_name, role)
values ('UUID-DE-TU-USUARIO', 'Tu nombre', 'super_admin')
on conflict (id) do update
set display_name = excluded.display_name, role = excluded.role;
```

No hay creación automática de perfiles administrativos para visitantes que se registren. Desactiva el registro público si no lo necesitas. Los roles vienen de `profiles`, no de metadatos editables por el propio usuario.

Reinicia `npm run dev` e inicia sesión en `/admin`. Si puedes autenticarte pero no hay rol asignado, vuelve a revisar el UUID del perfil.

## 4. Invitaciones desde Usuarios

En **Authentication → URL Configuration**, configura Site URL y permite tu URL local y de producción con `/admin/set-password`.

En la plantilla de correo **Invite user**, usa un enlace de confirmación a la ruta implementada, por ejemplo:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite">Aceptar invitación</a>
```

Configura SMTP para envío de producción y revisa sus límites. Un superadministrador podrá invitar usuarios desde `/admin/users`; reciben el enlace, se autentican y configuran una contraseña de al menos 12 caracteres. Para probar localmente, usa un Site URL que puedas abrir en el mismo equipo.

No incluyas `SUPABASE_SERVICE_ROLE_KEY` en variables públicas. Se utiliza para crear el perfil tras la invitación y para guardar envíos públicos mediante la función limitada `submit_form`.

## 5. Qué comprobar

1. Inicio de sesión y cierre de sesión.
2. Creación, guardado, previsualización y publicación de una página.
3. Autoguardado a los 30 segundos y restauración de revisiones.
4. Rol editor sin acceso a publicación, apariencia, mensajes ni usuarios.
5. Imagen/video subido a Storage, metadatos y selector multimedia.
6. Publicación de un lanzamiento con canciones y una galería con fotos.
7. Contacto recibido en Mensajes y newsletter recibido en Suscriptores.
8. Publicación programada con una fecha cercana.

## Operación

Haz copias de seguridad de PostgreSQL y Storage antes de aplicar nuevas migraciones. Las revisiones del CMS no sustituyen un backup completo. Los formularios tienen límites en PostgreSQL; un volumen elevado puede requerir protección adicional en la plataforma. Las imágenes finales, la región de Supabase y los tamaños de video afectan el rendimiento.

Documentación oficial: [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Storage](https://supabase.com/docs/guides/storage).
