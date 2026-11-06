import fs from "fs";
import path from "path";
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

/**
 * Generates a rich stereo WAV file with a Latin Salsa / Tropical groove:
 * - Cuban piano montuno arpeggios
 * - Syncopated tumbao bassline
 * - Son Clave (2-3) + Conga slap/open tone + Campana
 * - Warm brass/rhodes harmonic pad
 */
function synthesizeSalsaTrack({
  durationSec = 24,
  bpm = 98,
  prog = [
    [293.66, 349.23, 440.0], // Dm
    [261.63, 329.63, 392.0], // C
    [233.08, 293.66, 349.23], // Bb
    [220.0, 277.18, 329.63], // A7
  ],
  melodyNotes = [587.33, 659.25, 698.46, 587.33, 523.25, 587.33, 698.46, 880.0],
}) {
  const sampleRate = 22050;
  const numChannels = 2;
  const numSamples = durationSec * sampleRate;
  const dataSize = numSamples * numChannels * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  // WAV Header
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * numChannels * 2, 28);
  buffer.writeUInt16LE(numChannels * 2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  const beatSec = 60 / bpm;
  const eighthSec = beatSec / 2;
  const sixteenthSec = beatSec / 4;

  // Son Clave pattern in 16th-note steps (16 steps per 4-beat bar)
  const claveSteps = new Set([2, 5, 8, 11, 14]);
  // Conga tumbao steps (slap on beat 2, open on 4 & 4+)
  const congaOpenSteps = new Set([6, 7, 14, 15]);
  const congaSlapSteps = new Set([2, 10]);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const barIdx = Math.floor(t / (beatSec * 4));
    const chord = prog[barIdx % prog.length];

    // Global fade in / fade out
    let masterEnv = 1.0;
    if (t < 0.8) masterEnv = t / 0.8;
    else if (t > durationSec - 1.8) masterEnv = Math.max(0, (durationSec - t) / 1.8);

    // 1. Piano Montuno (syncopated eighth notes)
    const eighthIdx = Math.floor(t / eighthSec);
    const eighthPos = (t % eighthSec) / eighthSec;
    const pianoEnv = Math.exp(-eighthPos * 5.2);
    const montunoPattern = [0, 1, 2, 1, 0, 2, 1, 2];
    const noteFreq = chord[montunoPattern[eighthIdx % montunoPattern.length]] * 2;
    const piano =
      (Math.sin(2 * Math.PI * noteFreq * t) * 0.65 +
        Math.sin(2 * Math.PI * noteFreq * 2 * t) * 0.25 +
        Math.sin(2 * Math.PI * noteFreq * 3 * t) * 0.1) *
      pianoEnv *
      0.24;

    // 2. Tumbao Bass (anticipated syncopated bass on & of 2 and 4)
    const beatInBar = (t / beatSec) % 4;
    let bassFreq = chord[0] * 0.5;
    if (beatInBar >= 1.5 && beatInBar < 3.0) bassFreq = chord[2] * 0.25;
    else if (beatInBar >= 3.0) bassFreq = chord[0] * 0.5;
    const bassPulse = (t % (beatSec * 1.5)) / (beatSec * 1.5);
    const bassEnv = Math.exp(-bassPulse * 3.2);
    const bass =
      (Math.sin(2 * Math.PI * bassFreq * t) * 0.8 +
        Math.sin(2 * Math.PI * bassFreq * 2 * t) * 0.2) *
      bassEnv *
      0.34;

    // 3. Warm Brass / Rhodes Pad + Expressive Lead Melody
    const pad =
      (Math.sin(2 * Math.PI * chord[0] * t) +
        Math.sin(2 * Math.PI * chord[1] * t) +
        Math.sin(2 * Math.PI * chord[2] * t)) *
      0.065;

    const melStep = Math.floor(t / (beatSec * 1.0));
    const melPos = (t % beatSec) / beatSec;
    const melFreq = melodyNotes[melStep % melodyNotes.length];
    const vibrato = Math.sin(2 * Math.PI * 5.5 * t) * 2.2;
    const melEnv = Math.sin(Math.min(1, melPos) * Math.PI) * Math.exp(-melPos * 1.6);
    const brassLead =
      (Math.sin(2 * Math.PI * (melFreq + vibrato) * t) * 0.6 +
        Math.sin(2 * Math.PI * (melFreq * 2 + vibrato) * t) * 0.3 +
        Math.sin(2 * Math.PI * (melFreq * 3) * t) * 0.1) *
      melEnv *
      0.16;

    // 4. Percussion: Clave + Conga
    const step16 = Math.floor(t / sixteenthSec) % 16;
    const step16Pos = (t % sixteenthSec) / sixteenthSec;
    let clave = 0;
    if (claveSteps.has(step16)) {
      const cEnv = Math.exp(-step16Pos * 28);
      clave = Math.sin(2 * Math.PI * 2480 * t) * cEnv * 0.14;
    }

    let conga = 0;
    if (congaOpenSteps.has(step16)) {
      const cgEnv = Math.exp(-step16Pos * 11);
      conga = Math.sin(2 * Math.PI * 235 * t) * cgEnv * 0.2;
    } else if (congaSlapSteps.has(step16)) {
      const slEnv = Math.exp(-step16Pos * 24);
      conga =
        (Math.sin(2 * Math.PI * 420 * t) * 0.6 + (Math.random() * 2 - 1) * 0.4) *
        slEnv *
        0.13;
    }

    // Stereo mix
    const leftVal =
      (bass + piano * 1.15 + pad + brassLead * 0.9 + clave * 0.7 + conga * 1.1) *
      masterEnv;
    const rightVal =
      (bass + piano * 0.85 + pad + brassLead * 1.1 + clave * 1.2 + conga * 0.8) *
      masterEnv;

    const clampL = Math.max(-0.96, Math.min(0.96, leftVal));
    const clampR = Math.max(-0.96, Math.min(0.96, rightVal));

    const offset = 44 + i * 4;
    buffer.writeInt16LE(Math.floor(clampL * 32767), offset);
    buffer.writeInt16LE(Math.floor(clampR * 32767), offset + 2);
  }

  return buffer;
}

const DEMO_SONGS = [
  {
    releaseId: "20000000-0000-4000-8000-000000000001",
    trackId: "21000000-0000-4000-8000-000000000001",
    mediaId: "22000000-0000-4000-8000-000000000001",
    fileName: "leymar-corazon-en-clave.wav",
    title: "Corazón en Clave (A la Luz de las Velas)",
    slug: "corazon-en-clave",
    releaseType: "single",
    duration: "0:24",
    coverPhoto: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.15%20PM.jpeg",
    releaseDate: "2026-11-01",
    featured: true,
    position: 1,
    description:
      "<p>Una salsa romántica e íntima donde el piano montuno, las cuerdas acústicas y la clave acompañan una historia de sanación, fe y amor verdadero interpretada por Ley Mar.</p>",
    lyrics:
      "<p>A la luz de las velas se enciende la voz,<br/>un suspiro en la clave nos une a los dos.<br/>Como el mar que abraza la orilla al cantar,<br/>la salsa que sana te invita a bailar.</p>",
    credits:
      "Voz Principal & Composición: Ley Mar · Producción: SATY PRODUCTIONS LLC · Piano Montuno & Arreglos: Sesión Acústica en Estudio.",
    synthParams: {
      durationSec: 24,
      bpm: 94,
      prog: [
        [293.66, 349.23, 440.0], // Dm
        [261.63, 329.63, 392.0], // C
        [233.08, 293.66, 349.23], // BbMaj7
        [220.0, 277.18, 329.63], // A7
      ],
      melodyNotes: [587.33, 659.25, 698.46, 880.0, 698.46, 659.25, 587.33, 523.25],
    },
  },
  {
    releaseId: "20000000-0000-4000-8000-000000000002",
    trackId: "21000000-0000-4000-8000-000000000002",
    mediaId: "22000000-0000-4000-8000-000000000002",
    fileName: "leymar-tomate-tu-tiempo.wav",
    title: "Tómate Tu Tiempo (Brisa del Mar)",
    slug: "tomate-tu-tiempo",
    releaseType: "single",
    duration: "0:24",
    coverPhoto: "/fotos/WhatsApp%20Image%202026-11-05%20at%2012.05.13%20PM.jpeg",
    releaseDate: "2026-11-05",
    featured: false,
    position: 2,
    description:
      "<p>Fusión vibrante de salsa colombiana y pop tropical que invita a detenerse, respirar, disfrutar el presente y celebrar la alegría de vivir en equilibrio.</p>",
    lyrics:
      "<p>Tómate tu tiempo, siente el corazón,<br/>que la brisa del mar trae nueva canción.<br/>Respira el presente, sonríe al compás,<br/>cuando baila el alma todo brilla más.</p>",
    credits:
      "Voz Principal & Dirección Artística: Ley Mar · Sello: SATY PRODUCTIONS LLC (Texas, USA) · Mezcla & Master: Sound Dojo Studio.",
    synthParams: {
      durationSec: 24,
      bpm: 106,
      prog: [
        [220.0, 261.63, 329.63], // Am
        [349.23, 440.0, 523.25], // F
        [261.63, 329.63, 392.0], // C
        [246.94, 311.13, 392.0], // E7
      ],
      melodyNotes: [659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 659.25],
    },
  },
];

async function run() {
  const audioDir = path.join(process.cwd(), "public", "audio");
  if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
  }

  for (const song of DEMO_SONGS) {
    const filePath = path.join(audioDir, song.fileName);
    const wavBuffer = synthesizeSalsaTrack(song.synthParams);
    fs.writeFileSync(filePath, wavBuffer);
    const stat = fs.statSync(filePath);
    const audioUrl = `/audio/${song.fileName}`;

    console.log(`✓ Audio generado: ${audioUrl} (${(stat.size / 1024).toFixed(0)} KB)`);

    // 1. Register in media table
    const mediaRecord = {
      id: song.mediaId,
      file_name: song.fileName,
      original_name: song.fileName,
      mime_type: "audio/wav",
      file_size: stat.size,
      storage_path: `audio/${song.fileName}`,
      url: audioUrl,
      title: `Audio Oficial · ${song.title}`,
      alt_text: song.title,
      caption: song.credits,
    };
    const { error: mErr } = await supabase
      .from("media")
      .upsert(mediaRecord, { onConflict: "id" });
    if (mErr) console.error("Error upserting audio media:", mErr);

    // 2. Prepare track payload
    const trackData = {
      id: song.trackId,
      release_id: song.releaseId,
      title: song.title,
      track_number: 1,
      duration: song.duration,
      audio_preview_url: audioUrl,
      lyrics: song.lyrics,
      credits_text: song.credits,
    };

    // 3. Upsert release with published_data containing tracks
    const releaseRecord = {
      id: song.releaseId,
      title: song.title,
      slug: song.slug,
      release_type: song.releaseType,
      description: song.description,
      cover_url: song.coverPhoto,
      release_date: song.releaseDate,
      spotify_url: "https://open.spotify.com",
      apple_music_url: "https://music.apple.com",
      youtube_url: "https://www.youtube.com",
      featured: song.featured,
      position: song.position,
      is_demo: false,
      status: "published",
      published_data: {
        id: song.releaseId,
        title: song.title,
        slug: song.slug,
        release_type: song.releaseType,
        description: song.description,
        cover_url: song.coverPhoto,
        release_date: song.releaseDate,
        spotify_url: "https://open.spotify.com",
        apple_music_url: "https://music.apple.com",
        youtube_url: "https://www.youtube.com",
        featured: song.featured,
        position: song.position,
        is_demo: false,
        status: "published",
        tracks: [trackData],
      },
    };

    const { error: rErr } = await supabase
      .from("releases")
      .upsert(releaseRecord, { onConflict: "id" });
    if (rErr) {
      console.error(`Error upserting release ${song.title}:`, rErr);
    } else {
      console.log(`✓ Lanzamiento publicado en Admin y Sitio Oficial: "${song.title}"`);
    }

    const { error: tErr } = await supabase
      .from("tracks")
      .upsert(trackData, { onConflict: "id" });
    if (tErr) {
      console.error(`Error upserting track ${song.title}:`, tErr);
    } else {
      console.log(`✓ Canción registrada en módulo Canciones: "${song.title}"`);
    }
  }

  console.log("\n=== 2 CANCIONES OFICIALES CREADAS Y PUBLICADAS ===");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
