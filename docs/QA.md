# Verificación y aceptación — 2026-10-06

## Comprobado localmente

Integración Isak: comprobación visual en escritorio/móvil, controles claro/oscuro, tarjeta lateral y navegación adaptativa. Las pruebas públicas comprueban también el color resultante de la cabecera tras el cambio de tema.

- `npm run lint`: sin errores ni avisos del código.
- `npm run typecheck`: TypeScript estricto sin errores.
- `npm run build`: compilación de producción Next.js correcta.
- `npm run test`: 7 pruebas, incluida una integración PostgreSQL/PGlite que aplica migración y seed.
- `npm run test:e2e`: 11 pruebas Playwright aprobadas y una repetición móvil del login omitida intencionalmente, escritorio 1440 px y móvil 390 px.

El editor se prueba con sus componentes reales en un servidor efímero exclusivo de tests, sin añadir rutas ni omitir autenticación en la aplicación. Se comprueban nombres, edición de Hero, selección de video, overlay porcentual, altura, ocultar/mostrar, duplicar/eliminar y reordenar por posición y teclado. Este entorno modifica estado en memoria. Por separado, la integración PostgreSQL verifica que las secciones editadas se guardan, se reflejan en `page_sections` y solo cambian el contenido público al publicar. No sustituye el recorrido autenticado contra Supabase real.

La integración SQL comprueba: creación de contenido, música con tracklist publicado, conciertos, aislamiento de borradores, revisiones, bloqueo de publicación y escalado de rol de un editor, denegación de escrituras directas, programación, protección frente a modificar la fecha programada sin permiso, despublicación, tablas privadas inaccesibles a anónimos y límite transaccional de formularios.

Las pruebas de código comprueban: permisos, saneamiento HTML, URLs seguras, proveedores de iframe permitidos, consentimiento obligatorio, rechazo de campos de publicación inyectados y compatibilidad con columnas opcionales `null` de PostgreSQL.

Las pruebas de navegador comprueban: navegación principal y móvil, rutas públicas y detalles de demostración, ausencia de desbordamiento horizontal, título hero dentro del viewport, canonical, protección de admin/preview, formularios de demostración deshabilitados y respuesta sin falso éxito cuando el backend no está configurado. Capturas locales en `test-results/` (no versionadas).

`npm audit --omit=dev`: sin vulnerabilidades reportadas en dependencias de producción al verificar. La auditoría completa informa cinco entradas de severidad alta en la cadena de desarrollo `eslint-config-next → fast-glob → micromatch → braces` (una vulnerabilidad subyacente de agotamiento de pila). No existe una actualización compatible propuesta por npm en esta instalación; su solución automática implica bajar Next ESLint a otra versión principal. No se aplicó ese downgrade incompatible. Esto no forma parte del bundle de producción; revisar la actualización del proveedor antes de procesar patrones externos no confiables con las herramientas de desarrollo.

## Docker real y pendientes remotos

Supabase real está funcionando en Docker. Se verificaron login, guardado autenticado, publicación bilingüe, vista previa ES/EN, Storage y contacto persistido. Las pruebas PGlite siguen usando stubs; son independientes de estas comprobaciones reales. El proyecto remoto y los siguientes flujos de producción continúan pendientes.

- [ ] Aplicar migración/seed en el proyecto elegido.
- [ ] Crear el primer superadministrador y comprobar login/logout.
- [ ] Invitar un editor, aceptar el enlace y configurar su contraseña.
- [ ] Crear una página desde `/admin/pages/new`.
- [ ] Editar texto enriquecido, arrastrar bloques y guardar.
- [ ] Esperar 30 segundos y comprobar autoguardado.
- [ ] Abrir preview desktop/tablet/móvil y restaurar una revisión.
- [ ] Publicar, programar y despublicar una página.
- [ ] Subir imagen y video reales; seleccionar desde un bloque.
- [ ] Editar metadatos, reemplazar un archivo y eliminar uno sin referencias.
- [ ] Crear y publicar lanzamiento con canciones y enlaces reales.
- [ ] Crear concierto, publicar y probar entradas/agotar.
- [ ] Crear galería con fotos y publicar.
- [ ] Editar apariencia, logo, favicon y verificar el sitio.
- [ ] Enviar contacto y newsletter; confirmar registros, marcar leído y exportar CSV.
- [ ] Verificar restricciones con cuentas admin y editor.

## Pendiente de producción

- [ ] Añadir video, fotografías, biografía y enlaces oficiales.
- [ ] Retirar o sustituir los registros de demostración.
- [ ] Configurar origen canónico, email y variables en Vercel.
- [ ] Desplegar y comprobar Auth/Storage/formularios con el dominio real.
- [ ] Medir Lighthouse con medios finales. No se han declarado puntuaciones inventadas.
- [ ] Configurar analítica si se necesitan visitas; el dashboard señala que no está conectada.

No se ha desplegado una versión pública ni se ha configurado un servicio de campañas de correo. Los mensajes se guardan en el inbox y newsletter administra suscriptores.
