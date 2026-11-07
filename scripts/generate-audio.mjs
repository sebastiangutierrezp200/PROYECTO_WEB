import fs from "fs";
import path from "path";

function synthesizeSalsaTrack({
  durationSec = 24,
  bpm = 98,
  prog = [
    [293.66, 349.23, 440.0],
    [261.63, 329.63, 392.0],
    [233.08, 293.66, 349.23],
    [220.0, 277.18, 329.63],
  ],
  melodyNotes = [587.33, 659.25, 698.46, 587.33, 523.25, 587.33, 698.46, 880.0],
}) {
  const sampleRate = 22050;
  const numChannels = 2;
  const numSamples = durationSec * sampleRate;
  const dataSize = numSamples * numChannels * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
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

  const claveSteps = new Set([2, 5, 8, 11, 14]);
  const congaOpenSteps = new Set([6, 7, 14, 15]);
  const congaSlapSteps = new Set([2, 10]);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const barIdx = Math.floor(t / (beatSec * 4));
    const chord = prog[barIdx % prog.length];

    let masterEnv = 1.0;
    if (t < 0.8) masterEnv = t / 0.8;
    else if (t > durationSec - 1.8) masterEnv = Math.max(0, (durationSec - t) / 1.8);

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
        (Math.sin(2 * Math.PI * 420 * t) * 0.6 + Math.sin(2 * Math.PI * 910 * t) * 0.4) *
        slEnv *
        0.13;
    }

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

const audioDir = path.join(process.cwd(), "public", "audio");
if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
}

const songs = [
  {
    fileName: "leymar-corazon-en-clave.wav",
    synthParams: {
      durationSec: 24,
      bpm: 94,
      prog: [
        [293.66, 349.23, 440.0],
        [261.63, 329.63, 392.0],
        [233.08, 293.66, 349.23],
        [220.0, 277.18, 329.63],
      ],
      melodyNotes: [587.33, 659.25, 698.46, 880.0, 698.46, 659.25, 587.33, 523.25],
    },
  },
  {
    fileName: "leymar-tomate-tu-tiempo.wav",
    synthParams: {
      durationSec: 24,
      bpm: 102,
      prog: [
        [392.0, 493.88, 587.33],
        [329.63, 392.0, 493.88],
        [261.63, 329.63, 392.0],
        [293.66, 369.99, 440.0],
      ],
      melodyNotes: [783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 783.99, 587.33],
    },
  },
];

for (const song of songs) {
  const filePath = path.join(audioDir, song.fileName);
  if (!fs.existsSync(filePath)) {
    const buf = synthesizeSalsaTrack(song.synthParams);
    fs.writeFileSync(filePath, buf);
    console.log(`Generated ${song.fileName} (${Math.round(buf.length / 1024)} KB)`);
  }
}
