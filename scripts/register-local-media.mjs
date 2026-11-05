import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx > 0) {
        const k = trimmed.slice(0, eqIdx).trim();
        const v = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
        process.env[k] = v;
      }
    }
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false },
});

const PHOTO_METADATA = [
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.05.15 PM.jpeg",
    title: "Concierto a la Luz de las Velas: Romance & Clásicos",
    alt: "Leymar en vestido de gala interpretando salsa romántica rodeada de cientos de velas cálidas",
    caption: "Una noche mágica donde la salsa acústica y la intimidad de las velas crearon una conexión irrepetible con el público.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.05.09 PM.jpeg",
    title: "Celebración de Ciudadanía: Nuevos Horizontes",
    alt: "Leymar celebrando con su certificado de ciudadanía en la ceremonia oficial de USCIS",
    caption: "Un hito personal y profesional que marca el inicio de una nueva etapa de expansión y sueños cumplidos.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.05.10 PM.jpeg",
    title: "Orgullo & Determinación: Ciudadana del Mundo",
    alt: "Leymar posando feliz con las banderas y documentos conmemorativos",
    caption: "La música no tiene fronteras: llevando el sabor y la identidad colombiana a cada rincón del mundo.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.05.11 PM.jpeg",
    title: "Gratitud & Sonrisas: Un Sueño Realizado",
    alt: "Leymar sonriendo radiante con su carpeta oficial de naturalización",
    caption: "Agradecida con el camino recorrido y lista para todo lo que la música tiene preparado.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.05.14 PM.jpeg",
    title: "Graduación & Reconocimiento en Sound Dojo Studio",
    alt: "Marcela Satizabal (Leymar) recibiendo su certificación de excelencia musical en Sound Dojo Studio",
    caption: "Formación constante y pasión por la producción de alta calidad en los estudios de Sound Dojo.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.52 PM.jpeg",
    title: "Sesión Vinilo: Apoyando a los Músicos",
    alt: "Leymar con gorra 'Support Musicians' y el legendario vinilo Thriller de Michael Jackson junto a Snoopy",
    caption: "El respeto a las raíces y a los creadores que inspiraron generaciones de ritmo, melodía y disciplina.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.53 PM.jpeg",
    title: "Clásicos Eternos: Homenaje a Michael Jackson",
    alt: "Leymar sosteniendo los álbumes en vinilo Off The Wall y Thriller 40",
    caption: "Estudiando los arreglos y el groove de Quincy Jones y Michael Jackson para enriquecer la salsa moderna.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.54 PM.jpeg",
    title: "Vibra Creativa: Snoopy & Joyas del Pop",
    alt: "Leymar en sesión relajada en casa compartiendo su colección de vinilos",
    caption: "Un momento espontáneo en el hogar creativo donde nacen las mejores ideas musicales.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.56 PM.jpeg",
    title: "Pasión Melómana: La Magia del Sonido Análogo",
    alt: "Detalle de Leymar con la portada conmemorativa Thriller 40 y Snoopy",
    caption: "La calidez del vinilo transmite la energía pura de cada instrumento tal como fue grabado.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.05.12 PM.jpeg",
    title: "Mirada al Horizonte: Naturaleza & Salsa",
    alt: "Leymar al aire libre sosteniendo una cámara fotográfica con palmeras de fondo",
    caption: "Capturando paisajes, memorias y nuevas perspectivas visuales durante las grabaciones.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.05.13 PM.jpeg",
    title: "Noche de Gala & Inspiración Bohemia",
    alt: "Retrato nocturno de Leymar sonriente en camino al concierto",
    caption: "La emoción de la noche cuando las luces se encienden y el ritmo empieza a vibrar.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.08 PM.jpeg",
    title: "Energía Diaria & Autenticidad",
    alt: "Leymar con gorra The Home Depot sonriendo en jornada cotidiana",
    caption: "La esencia de ser real: trabajo duro, constancia y una sonrisa para cada nuevo proyecto.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.42 PM.jpeg",
    title: "Set Acústico: Maracas, Orquídeas & Vela",
    alt: "Composición artística con consola Pioneer DJ, orquídeas amarillas, vela encendida y maracas artesanales",
    caption: "La fusión perfecta de instrumentos ancestrales percutivos con tecnología de mezcla de última generación.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.44 PM.jpeg",
    title: "Consola Pioneer & Flores: El Altar Musical",
    alt: "Vista cenital de la controladora Pioneer DJ iluminada junto a orquídeas y micrófono profesional",
    caption: "Cada elemento en este espacio está dispuesto para inspirar ritmo, paz y frescura melódica.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.45 PM.jpeg",
    title: "Choose Happy: Filosofía de Vida & Música",
    alt: "Cuadro 'Choose Happy' junto al micrófono rosado de estudio y la consola DJ",
    caption: "Elegir la felicidad es una decisión diaria que Leymar transmite en cada compás de sus canciones.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.45 PM (1).jpeg",
    title: "Luces de Neón & Mezcla En Vivo",
    alt: "Detalle de los pads retroiluminados y knobs de la consola Pioneer DJ XDJ-RX3",
    caption: "Control total sobre la dinámica rítmica, transiciones y efectos para la pista de baile.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.46 PM.jpeg",
    title: "Ritmo en las Venas: Clave & Percusión",
    alt: "Primer plano de maracas en madera grabada reposando sobre el jog wheel de la consola",
    caption: "El corazón de la salsa: la clave que guía el baile y el sentimiento latino.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.47 PM.jpeg",
    title: "Estudio Íntimo: Iluminación Cálida",
    alt: "Vela encendida proyectando sombras suaves sobre la cabina de sonido",
    caption: "Atmósfera íntima para componer letras sinceras cargadas de psicología y amor.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.48 PM.jpeg",
    title: "Monocromático de Ensayo: Enfoque & Precisión",
    alt: "Fotografía en blanco y negro de la consola Pioneer DJ y orquídeas en alto contraste",
    caption: "La elegancia del blanco y negro refleja la disciplina de los ensayos técnicos.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.49 PM.jpeg",
    title: "Micrófono & Melodía: Voz en Primer Plano",
    alt: "Micrófono dinámico profesional en acabado oro rosa sobre la mesa de mezcla",
    caption: "El instrumento principal: la voz que conecta emociones y sana a través de la salsa.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.50 PM.jpeg",
    title: "Clásicos en Blanco y Negro: Contraste Puro",
    alt: "Detalle artístico B&W de los faders y ecualizadores de la mezcladora de sonido",
    caption: "Puliendo cada frecuencia para que la salsa retumbe con claridad y fuerza.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.51 PM.jpeg",
    title: "Paz, Aroma & Sonido: Orquídea Tropical",
    alt: "Orquídea fresca iluminando el rincón de trabajo sonoro de Leymar",
    caption: "Naturaleza y tecnología en perfecta armonía dentro del santuario creativo.",
  },
  {
    fileName: "WhatsApp Image 2026-11-05 at 12.04.51 PM (1).jpeg",
    title: "Texturas Análogas & Sentimiento Percusivo",
    alt: "Encuadre lateral en blanco y negro de las maracas y la consola de DJ",
    caption: "El eco de la tradición salsera inmortalizado en una composición visual contemporánea.",
  },
];

const VIDEOS_METADATA = [
  {
    id: "30000000-0000-4000-8000-000000000001",
    fileName: "WhatsApp Video 2026-11-05 at 12.05.05 PM.mp4",
    title: "Vibra & Chocolate: Sesión Off The Wall con Leymar",
    slug: "vibra-y-chocolate-sesion-off-the-wall",
    thumbnailPhotoFile: "WhatsApp Image 2026-11-05 at 12.04.54 PM.jpeg",
    description: "Momento íntimo y divertido en el estudio: Leymar disfrutando un toque dulce de chocolate artesanal mientras baila al ritmo de los grandes vinilos clásicos de su colección personal.",
    featured: true,
  },
  {
    id: "30000000-0000-4000-8000-000000000002",
    fileName: "WhatsApp Video 2026-11-05 at 12.05.08 PM.mp4",
    title: "Puro Ritmo & Cariño: Bailando con Snoopy",
    slug: "puro-ritmo-y-carino-bailando-con-snoopy",
    thumbnailPhotoFile: "WhatsApp Image 2026-11-05 at 12.04.53 PM.jpeg",
    description: "La alegría y el sabor de la salsa no se detienen: Leymar compartiendo un instante espontáneo y lleno de ritmo junto a su inseparable compañero Snoopy con su gorra de 'Support Musicians'.",
    featured: true,
  },
];

async function run() {
  console.log("=== REGISTRANDO FOTOS Y VIDEOS LOCALES EN EL CMS ===");

  // 1. Registrar las 23 fotos en public.media
  const registeredMedia = [];
  const galleryItems = [];

  for (let i = 0; i < PHOTO_METADATA.length; i++) {
    const meta = PHOTO_METADATA[i];
    const fullPath = path.join(process.cwd(), "public", "fotos", meta.fileName);
    if (!fs.existsSync(fullPath)) {
      console.warn(`File not found: ${fullPath}`);
      continue;
    }
    const stat = fs.statSync(fullPath);
    // Deterministic UUID for repeatability
    const hash = crypto.createHash("md5").update(meta.fileName).digest("hex");
    const mediaId = `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
    const webUrl = `/fotos/${encodeURIComponent(meta.fileName)}`;

    const mediaRecord = {
      id: mediaId,
      file_name: meta.fileName,
      original_name: meta.fileName,
      mime_type: "image/jpeg",
      file_size: stat.size,
      storage_path: `fotos/${meta.fileName}`,
      url: webUrl,
      title: meta.title,
      alt_text: meta.alt,
      caption: meta.caption,
    };

    const { error: mediaErr } = await supabase
      .from("media")
      .upsert(mediaRecord, { onConflict: "id" });

    if (mediaErr) {
      console.error(`Error upserting media ${meta.fileName}:`, mediaErr);
    } else {
      registeredMedia.push(mediaRecord);
      galleryItems.push({
        id: `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-9${hash.slice(17, 20)}-${hash.slice(20, 32)}`,
        gallery_id: "40000000-0000-4000-8000-000000000001",
        media_id: mediaId,
        position: i + 1,
        caption: meta.title,
      });
    }
  }

  console.log(`✓ ${registeredMedia.length} fotos registradas en tabla 'media'.`);

  // 2. Asociar fotos a la Galería Oficial ('40000000-0000-4000-8000-000000000001')
  // Borrar items previos de demostración
  await supabase
    .from("gallery_items")
    .delete()
    .eq("gallery_id", "40000000-0000-4000-8000-000000000001");

  const { error: itemsErr } = await supabase
    .from("gallery_items")
    .insert(galleryItems);

  if (itemsErr) {
    console.error("Error inserting gallery items:", itemsErr);
  } else {
    console.log(`✓ ${galleryItems.length} fotografías vinculadas a la Galería Oficial.`);
  }

  // 3. Actualizar portada y datos de la galería
  const coverUrl = `/fotos/${encodeURIComponent(PHOTO_METADATA[0].fileName)}`;
  const publishedItems = registeredMedia.map((m, idx) => ({
    id: m.id,
    url: m.url,
    caption: m.title,
    alt_text: m.alt_text,
    position: idx + 1,
  }));

  const { error: galErr } = await supabase
    .from("galleries")
    .update({
      title: "Momentos, Conciertos & Sesiones en Estudio",
      description: "<p>Colección fotográfica oficial de Leymar: conciertos íntimos a la luz de las velas, homenajes al vinilo, sesiones de grabación y grandes hitos personales y profesionales.</p>",
      cover_url: coverUrl,
      is_demo: false,
      status: "published",
      published_data: {
        id: "40000000-0000-4000-8000-000000000001",
        title: "Momentos, Conciertos & Sesiones en Estudio",
        slug: "galeria-demo",
        description: "<p>Colección fotográfica oficial de Leymar: conciertos íntimos a la luz de las velas, homenajes al vinilo, sesiones de grabación y grandes hitos personales y profesionales.</p>",
        cover_url: coverUrl,
        is_demo: false,
        status: "published",
        items: publishedItems,
      },
    })
    .eq("id", "40000000-0000-4000-8000-000000000001");

  if (galErr) {
    console.error("Error updating gallery:", galErr);
  } else {
    console.log("✓ Galería oficial actualizada con portada y 23 fotos completas.");
  }

  // 4. Registrar los 2 videos en public.videos
  for (const vMeta of VIDEOS_METADATA) {
    const fullPath = path.join(process.cwd(), "public", "videos", vMeta.fileName);
    if (!fs.existsSync(fullPath)) {
      console.warn(`Video not found: ${fullPath}`);
      continue;
    }
    const webUrl = `/videos/${encodeURIComponent(vMeta.fileName)}`;
    const thumbUrl = `/fotos/${encodeURIComponent(vMeta.thumbnailPhotoFile)}`;

    const videoRecord = {
      id: vMeta.id,
      title: vMeta.title,
      slug: vMeta.slug,
      description: `<p>${vMeta.description}</p>`,
      platform: "file",
      video_url: webUrl,
      embed_url: "",
      thumbnail_url: thumbUrl,
      featured: vMeta.featured,
      status: "published",
      published_data: {
        id: vMeta.id,
        title: vMeta.title,
        slug: vMeta.slug,
        description: `<p>${vMeta.description}</p>`,
        platform: "file",
        video_url: webUrl,
        thumbnail_url: thumbUrl,
        featured: vMeta.featured,
        status: "published",
      },
    };

    const { error: vErr } = await supabase
      .from("videos")
      .upsert(videoRecord, { onConflict: "id" });

    if (vErr) {
      console.error(`Error upserting video ${vMeta.title}:`, vErr);
    } else {
      console.log(`✓ Video registrado: "${vMeta.title}"`);
    }
  }

  console.log("\n=== REGISTRO COMPLETADO EXITOSAMENTE ===");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
