import {
  generate,
  normalizePattern,
  patternSteps,
  stepLevel,
  type Pattern,
} from "./pattern";

export const maxPatternMidiBytes = 1024 * 1024;
const drumNotes = [
  36, 38, 42, 39, 46, 70, 45, 50, 37, 76, 56, 64, 35, 75, 81, 49,
];
const ticksPerBeat = 480;

function variableLength(value: number) {
  const bytes = [value & 127];
  while ((value >>= 7) > 0) bytes.unshift((value & 127) | 128);
  return bytes;
}

export function exportPatternMidi(source: Pattern, bpm: number) {
  const pattern = normalizePattern(source);
  if (!Number.isFinite(bpm) || bpm < 40 || bpm > 240)
    throw Error("Invalid master BPM");
  const ticksPerStep = ticksPerBeat / 4;
  const lastTick = patternSteps(pattern) * ticksPerStep;
  const notes: {
    tick: number;
    status: number;
    note: number;
    velocity: number;
  }[] = [];
  for (let step = 0; step < patternSteps(pattern); step++) {
    for (const [voice, note] of drumNotes.entries()) {
      const level = stepLevel(pattern, voice, step);
      if (!level) continue;
      const offset =
        ((pattern.microtiming?.[voice] ?? 0) * bpm * ticksPerBeat) / 60;
      const swing = step % 2 ? (pattern.swing ?? 0) * ticksPerStep : 0;
      // Keep the exported one-shot inside the active loop.
      const tick = Math.min(
        lastTick - 1,
        Math.max(0, Math.round(step * ticksPerStep + swing + offset)),
      );
      const velocity = Math.max(1, Math.round(level * 127));
      notes.push({ tick, status: 0x99, note, velocity });
      notes.push({
        tick: Math.min(lastTick, tick + 12),
        status: 0x89,
        note,
        velocity: 0,
      });
    }
  }
  if (!notes.length)
    throw Error("The current pattern has no audible hits to export");
  notes.sort((a, b) => a.tick - b.tick || a.status - b.status);
  const tempo = Math.round(60_000_000 / bpm);
  const track = [
    0,
    0xff,
    0x51,
    3,
    tempo >> 16,
    (tempo >> 8) & 255,
    tempo & 255,
    0,
    0xff,
    0x58,
    4,
    4,
    2,
    24,
    8,
  ];
  let previous = 0;
  for (const { tick, status, note, velocity } of notes) {
    track.push(...variableLength(tick - previous), status, note, velocity);
    previous = tick;
  }
  track.push(...variableLength(lastTick - previous), 0xff, 0x2f, 0);
  const result = new Uint8Array(22 + track.length);
  result.set([
    0x4d,
    0x54,
    0x68,
    0x64,
    0,
    0,
    0,
    6,
    0,
    0,
    0,
    1,
    ticksPerBeat >> 8,
    ticksPerBeat & 255,
    0x4d,
    0x54,
    0x72,
    0x6b,
  ]);
  new DataView(result.buffer).setUint32(18, track.length);
  result.set(track, 22);
  return result;
}

export function importPatternMidi(bytes: Uint8Array, genre: string) {
  if (bytes.length < 22 || bytes.length > maxPatternMidiBytes)
    throw Error("Invalid MIDI file size");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0) !== 0x4d546864 || view.getUint32(4) < 6)
    throw Error("Invalid Standard MIDI File header");
  const format = view.getUint16(8);
  const trackCount = view.getUint16(10);
  const division = view.getUint16(12);
  if (
    format > 1 ||
    !trackCount ||
    trackCount > 64 ||
    (format === 0 && trackCount !== 1) ||
    !division ||
    division >= 0x8000
  )
    throw Error(
      "Use a type 0 or 1 MIDI file with beat-based timing and up to 64 tracks",
    );

  const pattern = generate(genre);
  for (const row of pattern.rows) row.fill(false);
  const velocities = pattern.rows.map((row) => row.map(() => 0));
  pattern.velocities = velocities;
  pattern.volumes.fill(1);
  let cursor = 8 + view.getUint32(4);
  let lastStep = 0;
  let hits = 0;
  let skipped = 0;
  let merged = 0;
  let remaining = trackCount;
  while (remaining > 0) {
    if (cursor + 8 > bytes.length) throw Error("Truncated MIDI track header");
    const kind = view.getUint32(cursor);
    const end = cursor + 8 + view.getUint32(cursor + 4);
    if (end > bytes.length) throw Error("Truncated MIDI track");
    cursor += 8;
    if (kind !== 0x4d54726b) {
      cursor = end;
      continue;
    }
    remaining--;
    let tick = 0;
    let running = 0;
    let trackHasHits = false;
    let ended = false;
    const read = () => {
      if (cursor >= end) throw Error("Truncated MIDI event");
      return bytes[cursor++];
    };
    const readLength = () => {
      let length = 0;
      for (let index = 0; index < 4; index++) {
        const byte = read();
        length = length * 128 + (byte & 127);
        if (byte < 128) return length;
      }
      throw Error("Invalid MIDI variable-length value");
    };
    while (cursor < end) {
      tick += readLength();
      let status = read();
      if (status < 128) {
        if (!running) throw Error("Invalid MIDI running status");
        cursor--;
        status = running;
      }
      if (status === 0xff || status === 0xf0 || status === 0xf7) {
        running = 0;
        const meta = status === 0xff ? read() : -1;
        const size = readLength();
        if (cursor + size > end) throw Error("Truncated MIDI event data");
        if (
          meta === 0x58 &&
          (size !== 4 || bytes[cursor] !== 4 || bytes[cursor + 1] !== 2)
        )
          throw Error("Beat Lab MIDI import supports 4/4 time");
        if (meta === 0x2f) {
          if (size) throw Error("Invalid MIDI end of track");
          ended = true;
          break;
        }
        cursor += size;
        continue;
      }
      if (status >= 0xf0) throw Error("Unsupported MIDI event");
      running = status;
      const command = status >> 4;
      const note = read();
      const value = command === 0xc || command === 0xd ? 0 : read();
      if (note >= 128 || value >= 128) throw Error("Invalid MIDI channel data");
      if (status !== 0x99 || !value) continue;
      const voice = drumNotes.indexOf(note);
      const exactStep = (tick * 4) / division;
      if (voice < 0 || exactStep >= 64) {
        skipped++;
        continue;
      }
      const step = Math.min(63, Math.round(exactStep));
      if (pattern.rows[voice][step]) merged++;
      else hits++;
      pattern.rows[voice][step] = true;
      velocities[voice][step] = Math.max(velocities[voice][step], value / 127);
      lastStep = Math.max(lastStep, step + 1);
      trackHasHits = true;
    }
    if (!ended) throw Error("MIDI track is missing its end marker");
    if (trackHasHits)
      lastStep = Math.max(
        lastStep,
        Math.min(64, Math.ceil((tick * 4) / division)),
      );
    cursor = end;
  }
  if (!hits) throw Error("No supported channel 10 hits in the first four bars");
  pattern.steps = lastStep <= 16 ? 16 : lastStep <= 32 ? 32 : 64;
  return { pattern, hits, skipped, merged };
}
