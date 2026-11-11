import { normalizeLeymarCase } from "@/lib/utils/brand";

export type Locale = "es" | "en";
export const english: Record<string, string> = {
  "Selecciona una opción o cierra esta ventana.":
    "Choose an option or close this window.",
  "Revisa los campos y acepta el consentimiento.":
    "Check the fields and accept the consent statement.",
  "Has enviado varias solicitudes. Intenta de nuevo dentro de una hora.":
    "You have sent several requests. Please try again in an hour.",
  "No se pudo enviar. El servicio puede estar pendiente de configuración; inténtalo más tarde.":
    "Unable to send. The service may not be configured yet; please try again later.",
  Inicio: "Home",
  LEYMAR: "LEYMAR",
  Música: "Music",
  Videos: "Videos",
  Conciertos: "Live shows",
  Galería: "Gallery",
  Prensa: "Press",
  Contacto: "Contact",
  "LA PSICÓLOGA DE LA SALSA": "THE PSYCHOLOGIST OF SALSA",
  "La psicóloga de la salsa.": "The psychologist of salsa.",
  "CANTANTE · COMPOSITORA": "SINGER · SONGWRITER",
  "LA MÚSICA SE SIENTE": "FEEL THE MUSIC",
  "Salsa · Colombia": "Salsa · Colombia",
  "Salsa, pop y ritmos colombianos.": "Salsa, pop and Colombian rhythms.",
  "Cantante y compositora. Salsa, pop y ritmos colombianos.":
    "Singer and songwriter. Salsa, pop and Colombian rhythms.",
  "ESCUCHAR AHORA": "LISTEN NOW",
  "CONOCE A LEYMAR": "MEET LEYMAR",
  "CONOCE MÁS": "LEARN MORE",
  Hablemos: "Let's talk",
  "Mi música": "My music",
  "Una nueva experiencia está tomando forma.":
    "A new experience is taking shape.",
  "Contenido de demostración editable. Este espacio está preparado para los próximos anuncios oficiales de LEYMAR.":
    "Editable demo content. This space is ready for LEYMAR's upcoming official announcements.",
  "El próximo capítulo musical.": "The next musical chapter.",
  "La voz.\nEl sentimiento.\nLa salsa.": "The voice.\nThe feeling.\nThe salsa.",
  "Contenido de demostración editable: aquí podrás contar la historia de LEYMAR con sus palabras y fotografías oficiales.":
    "Editable demo content: tell LEYMAR's story here with her own words and official photographs.",
  "SALSA · SENTIMIENTO · LEYMAR · ": "SALSA · FEELING · LEYMAR · ",
  "La música se siente.": "Feel the music.",
  Discografía: "Discography",
  "En primera fila.": "In the front row.",
  "Contenido de demostración editable. Añade un video oficial desde el CMS.":
    "Editable demo content. Add an official video from the CMS.",
  "Nos vemos en vivo.": "See you live.",
  "Tu voz también cuenta una historia.": "Your voice tells a story too.",
  "Texto de demostración editable; reemplazar por una frase autorizada.":
    "Editable demo text; replace with an approved quote.",
  "En sus palabras.": "In their words.",
  "El ritmo sigue aquí.": "The rhythm continues here.",
  "Que la música nos encuentre.": "Let the music find us.",
  "Recibe novedades oficiales cuando estén disponibles.":
    "Receive official news when it becomes available.",
  "Hablemos.": "Let's talk.",
  "Contacto y propuestas profesionales.": "Contact and professional inquiries.",
  CONTACTAR: "GET IN TOUCH",
  "Biografía de demostración editable. Añade la historia oficial de LEYMAR desde Páginas.":
    "Editable demo biography. Add LEYMAR's official story from Pages.",
  "Conectemos.": "Let's connect.",
  "Contrataciones, prensa y propuestas.": "Bookings, press and inquiries.",
  "Tu próximo lanzamiento": "Your next release",
  "Contenido de demostración editable. Añade una portada y los enlaces oficiales de tu música.":
    "Editable demo content. Add artwork and official links to your music.",
  "Tu próximo video": "Your next video",
  "Contenido de demostración editable. Añade el video oficial.":
    "Editable demo content. Add the official video.",
  "Historias en imágenes": "Stories in pictures",
  "Galería de demostración editable. Añade fotografías oficiales desde Media.":
    "Editable demo gallery. Add official photographs from Media.",
  "Gracias. Tu mensaje ha sido recibido.":
    "Thank you. Your message has been received.",
  "Gracias. Hemos registrado tu solicitud.":
    "Thank you. Your request has been received.",
  "Las próximas fechas se anunciarán aquí.":
    "Upcoming dates will be announced here.",
  "Las próximas publicaciones aparecerán aquí.":
    "Upcoming press coverage will appear here.",
  "Los próximos lanzamientos aparecerán aquí.":
    "Upcoming releases will appear here.",
  "Las próximas imágenes aparecerán aquí.": "New images will appear here.",
  "Versión de demostración · contenido editable":
    "Demo version · editable content",
  "LEYMAR · Todos los derechos reservados.": "LEYMAR · All rights reserved.",
  "DEMOSTRACIÓN EDITABLE": "EDITABLE DEMO",
  "EXPLORAR LANZAMIENTO": "EXPLORE RELEASE",
  "LEER PUBLICACIÓN": "READ ARTICLE",
  "Los enlaces oficiales se publicarán aquí.":
    "Official links will be published here.",
  "Conciertos anteriores": "Past shows",
  AGOTADO: "SOLD OUT",
  ENTRADAS: "TICKETS",
  MÚSICA: "MUSIC",
  Letra: "Lyrics",
  "VOLVER A": "BACK TO",
  Nombre: "Name",
  "Correo electrónico": "Email address",
  "Teléfono (opcional)": "Phone (optional)",
  Asunto: "Subject",
  Mensaje: "Message",
  "Sitio web": "Website",
  "Tu correo electrónico": "Your email address",
  "tu@correo.com": "you@example.com",
  "Autorizo el uso de estos datos para responder a mi solicitud.":
    "I consent to the use of my information to respond to my inquiry.",
  "Quiero recibir novedades y autorizo guardar mi correo. Podré solicitar mi baja desde Contacto.":
    "I would like to receive updates and consent to storing my email. I can request to unsubscribe through Contact.",
  "ENVIANDO…": "SENDING…",
  "ENVIAR MENSAJE": "SEND MESSAGE",
  SUSCRIBIRME: "SUBSCRIBE",
  "Formulario de demostración. El envío estará disponible al conectar Supabase.":
    "Demo form. Sending will be available when Supabase is connected.",
  "Suscripción de demostración. Disponible al conectar Supabase.":
    "Demo subscription. Available when Supabase is connected.",
  "Escribe tu nombre.": "Enter your name.",
  "Escribe un correo válido.": "Enter a valid email address.",
  "Indica el asunto.": "Enter a subject.",
  "Escribe al menos 10 caracteres.": "Enter at least 10 characters.",
  "Necesitamos tu autorización para responder.":
    "Your consent is required to reply.",
  "Autoriza el envío de novedades.": "Please consent to receiving updates.",
  "No se pudo enviar. Inténtalo de nuevo.": "Unable to send. Please try again.",
  "Pausar video": "Pause video",
  "Reproducir video": "Play video",
  "Activar sonido": "Unmute",
  Silenciar: "Mute",
  "Explorar la página": "Explore the page",
  EXPLORA: "EXPLORE",
  "SALSA · POP · RITMOS COLOMBIANOS": "SALSA · POP · COLOMBIAN RHYTHMS",
  "Activar tema claro": "Switch to light theme",
  "Activar tema oscuro": "Switch to dark theme",
  "Volver arriba": "Back to top",
  "Perfil de la artista": "Artist profile",
  "Retrato de LEYMAR": "Portrait of LEYMAR",
  "Abrir menú": "Open menu",
  "Navegación principal": "Main navigation",
  "Navegación móvil": "Mobile navigation",
  "Ir al contenido": "Skip to content",
  "Pie de página": "Footer",
  Cerrar: "Close",
};
export function translate(value: string, locale: Locale): string {
  const normalized = normalizeLeymarCase(value);
  if (locale === "es") return normalized;
  if (english[normalized]) return normalizeLeymarCase(english[normalized]);
  if (english[value]) return normalizeLeymarCase(english[value]);
  // Translate known sentences inside rich text while preserving markup.
  if (normalized.includes("<"))
    return normalizeLeymarCase(
      normalized.replace(
        />([^<]+)</g,
        (_, text: string) => `>${english[text] || text}<`,
      ),
    );
  if (normalized.endsWith(" · LEYMAR"))
    return `${english[normalized.slice(0, -9)] || normalized.slice(0, -9)} · LEYMAR`;
  if (normalized === "LEYMAR · La psicóloga de la salsa.")
    return "LEYMAR · The psychologist of salsa.";
  return normalized;
}
export function localize<T>(value: T, locale: Locale): T {
  if (locale === "es") return value;
  if (typeof value === "string") return translate(value, locale) as T;
  if (Array.isArray(value)) return value.map((v) => localize(v, locale)) as T;
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(obj).map(([key, item]) => [
        key,
        typeof obj[`${key}_en`] === "string" &&
        (obj[`${key}_en`] as string).trim()
          ? obj[`${key}_en`]
          : localize(item, locale),
      ]),
    ) as T;
  }
  return value;
}
