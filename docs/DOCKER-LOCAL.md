# LEYMAR en Docker e idiomas

## Servicios preparados

Supabase CLI administra los contenedores Docker de PostgreSQL, Auth, Storage, API y Studio. Proyecto aislado: `leymar-official`. Los proyectos PRINT_FLOW y bingo-digital no se modificaron.

| Servicio | Dirección |
| --- | --- |
| Web | http://127.0.0.1:3000 |
| Administrador | http://127.0.0.1:3000/admin |
| Supabase Studio | http://127.0.0.1:56323 |
| API | http://127.0.0.1:56321 |
| PostgreSQL | 127.0.0.1:56322 |
| Correo de pruebas | http://127.0.0.1:56324 |

Usuario: **admin@leymar.local**, rol **super_admin**. Contraseña aleatoria en `.local/ACCESO-ADMIN.txt`. Las claves están en `.env.local`. Ambos se excluyen de Git. No hay credenciales en el código ni en este documento. No es una cuenta de correo para recibir mensajes externos.

## Uso diario

Inicia Docker Desktop. Desde la carpeta del proyecto:

```powershell
npm run db:start
npm run dev
```

Para detener los contenedores conservando datos: `npm run db:stop`. No uses `db reset`, `--no-backup` ni elimines volúmenes salvo que quieras borrar los datos locales. `npm run db:status` muestra el estado y claves locales: evita compartir su salida.

En otra máquina: `npm ci`, crear una vez la red `docker network create leymar-local`, `npm run db:start`, y `npm run db:setup-local`. El arranque inicial aplica migraciones y seed. El script genera las variables y el superadministrador si no existen; no restablece contraseñas. Para migraciones posteriores usa `npx supabase migration up --local`.

Esta instalación es para desarrollo en el equipo. Publicar en Internet requiere configurar infraestructura y credenciales de producción; no publiques directamente los servicios locales de Docker. El CLI publica los puertos Docker en las interfaces del host: las restricciones de acceso dependen del firewall de Windows.

## Español e inglés

El selector **ES / EN** aparece sobre el control de tema en escritorio y junto a él en móvil. Español es el valor inicial; la selección se guarda en la cookie `leymar-language` durante un año. Se conservan rutas como `/musica` y `/contacto` en ambos idiomas. El servidor entrega los textos y el atributo HTML `lang` correspondientes. No se crearon URLs SEO separadas por idioma.

- **Páginas → Editar → bloque → English**: títulos, subtítulos, textos y botones del bloque.
- **Páginas, Música, Videos, Conciertos, Galerías, Prensa, Navegación y otros módulos editoriales**: campos opcionales con sufijo **English**.
- **Apariencia / Ajustes**: traducciones de tarjeta lateral, pie y mensajes.
- Los formularios, errores habituales, navegación, fechas y controles públicos tienen traducciones incluidas.

Un campo inglés vacío usa la traducción incluida para los textos iniciales o conserva el original español. El contenido nuevo no se traduce automáticamente: completa su campo English. Guardar y publicar sigue el mismo flujo que el español, incluyendo la vista previa privada.

Las migraciones `202610060002_english_content.sql` y `202610060003_gallery_english_snapshot.sql` agregan las traducciones sin reemplazar contenido existente.

## Verificación

Login real, guardado de bloque inglés y vista previa privada probados por Playwright. Publicación bilingüe, subida/lectura de Storage con usuario autenticado y contacto persistido comprobados contra Docker; los registros de prueba se retiran. Las pruebas públicas funcionan con y sin backend, y las pruebas locales de administrador requieren el archivo privado de acceso.

Referencia: [desarrollo local oficial de Supabase](https://supabase.com/docs/guides/local-development).
