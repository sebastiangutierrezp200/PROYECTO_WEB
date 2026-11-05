# Plantilla Isak integrada en LEYMAR

Se adaptó la variante v1 de `isak-nextjs.rar` facilitada por el usuario. La web mantiene el motor de bloques, las rutas y el backend del proyecto LEYMAR.

## Dónde editar

- **Apariencia**: tema inicial claro/oscuro, fotografía y descripción alternativa de la tarjeta, etiqueta vertical, antetítulo, descripción, botones y destinos. También colores, tipografías, logotipo y medios del Hero.
- **Ajustes**: nombre LEYMAR y eslogan, compartidos con la tarjeta.
- **Navegación**: enlaces del menú vertical y móvil; conservan sus rutas y submenús.
- **Redes sociales**: enlaces de la tarjeta y pie de página.
- **Inicio → Editar**: Hero, contenidos, orden y visibilidad de los bloques. Guardar borrador y publicar conserva el flujo existente.
- **Música, Videos, Conciertos, Galerías y Prensa**: las colecciones siguen alimentando sus bloques y páginas de detalle.

El visitante puede cambiar entre tema claro y oscuro durante la navegación. Al recargar se utiliza el tema inicial configurado en Apariencia. En pantallas menores de 1100 px la tarjeta pasa al flujo de la página y el menú es desplegable.

La fotografía lateral utiliza la imagen elegida en Apariencia; en su ausencia, el poster del Hero. Si ambos están vacíos aparece una composición de vinilo, sin atribuir a Leymar el retrato de demostración de Isak. Faltan los medios oficiales.

## Integración técnica y procedencia

- `components/site/isak-frame.tsx`: adaptación de la estructura `HomeShell` / `UserSidebar`, usando datos publicados del CMS.
- `components/site/header.tsx`: navegación vertical accesible y menú móvil existentes.
- `components/site/hero.tsx`: incorpora el trazo SVG de `sections/Intro.tsx` para fondos sólidos/degradados; los fondos de video e imagen conservan sus controles.
- `app/isak.css`: estilos adaptados y limitados a `.isak-site`, para no alterar el administrador.
- `public/template/isak/`: ApfelGrotezk-Regular.otf, InterVariable.woff2 y cloud-bg.png copiados del paquete aportado. Los recursos conservan las condiciones de su distribución original; no se ha asignado una licencia nueva.
- La vista previa privada utiliza el mismo marco de la web.

No se incorporaron los datos profesionales, retratos, marcas o premios ficticios del portfolio. El formulario PHP y los scripts globales de Bootstrap de la plantilla no son necesarios: se emplean los formularios y componentes React del proyecto.

Los nuevos campos se guardan dentro de `theme_settings.tokens`; no requieren una migración de esquema. El seed opcional contiene los nuevos valores predeterminados. Para bases existentes, el servidor combina los tokens guardados con los valores nuevos; las tipografías existentes se conservan hasta cambiarlas en Apariencia.

## Verificación y límites

Pruebas de navegación desktop/móvil, cambio claro/oscuro, editor de bloques, protección de admin, formularios sin backend y persistencia SQL local. Supabase remoto y despliegue siguen pendientes según `SUPABASE.md` y `VERCEL.md`.
