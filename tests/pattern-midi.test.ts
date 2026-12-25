import { describe, expect, it } from "vitest";
import { generate } from "../packages/beat-engine/pattern";
import {
  exportArrangementMidi,
  exportPatternMidi,
  importPatternMidi,
} from "../packages/beat-engine/pattern-midi";

function midiTracks(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect(view.getUint32(0)).toBe(0x4d546864);
  expect(view.getUint16(8)).toBe(1);
  expect(view.getUint16(12)).toBe(480);
  let cursor = 14;
  return Array.from({ length: view.getUint16(10) }, () => {
    expect(view.getUint32(cursor)).toBe(0x4d54726b);
    const end = cursor + 8 + view.getUint32(cursor + 4);
    cursor += 8;
    const length = () => {
      let value = 0;
      let byte;
      do {
        byte = bytes[cursor++];
        value = value * 128 + (byte & 127);
      } while (byte & 128);
      return value;
    };
    let tick = 0;
    let name = "";
    let microsecondsPerBeat = 0;
    const hits: number[][] = [];
    while (cursor < end) {
      tick += length();
      const status = bytes[cursor++];
      if (status === 0xff) {
        const meta = bytes[cursor++];
        const size = length();
        if (meta === 3)
          name = new TextDecoder().decode(
            bytes.subarray(cursor, cursor + size),
          );
        if (meta === 0x51)
          microsecondsPerBeat =
            bytes[cursor] * 65536 + bytes[cursor + 1] * 256 + bytes[cursor + 2];
        cursor += size;
        if (meta === 0x2f) break;
      } else {
        const pitch = bytes[cursor++];
        const velocity = bytes[cursor++];
        if (status === 0x99) hits.push([tick, pitch, velocity]);
        else expect(status).toBe(0x89);
      }
    }
    expect(cursor).toBe(end);
    return { name, microsecondsPerBeat, hits, end: tick };
  });
}

function midi(...tracks: number[][]) {
  return Uint8Array.from([
    0x4d,
    0x54,
    0x68,
    0x64,
    0,
    0,
    0,
    6,
    0,
    tracks.length === 1 ? 0 : 1,
    0,
    tracks.length,
    0,
    96,
    ...tracks.flatMap((data) => [
      0x4d,
      0x54,
      0x72,
      0x6b,
      0,
      0,
      0,
      data.length,
      ...data,
    ]),
  ]);
}

describe("Beat Lab MIDI files", () => {
  it("writes one synchronized MIDI track per lane with entry repeats and cross-bar timing", () => {
    const blank = () => {
      const pattern = generate("House");
      pattern.rows.forEach((row) => row.fill(false));
      pattern.volumes.fill(1);
      return pattern;
    };
    const swing = blank();
    swing.rows[2][1] = true;
    swing.swing = 0.5;
    const early = blank();
    early.rows[0][0] = true;
    early.microtiming = [-0.05, ...Array(15).fill(0)];
    const clap = blank();
    clap.rows[3][0] = true;
    const mix = { muted: false, solo: false, volume: 1, pan: 0 };
    const file = exportArrangementMidi(
      [
        {
          ...mix,
          entries: [
            { name: "Swing", pattern: swing, bars: 1 },
            { name: "Early", pattern: early, bars: 2 },
          ],
          automation: [{ bar: 2, control: "volume", value: 0.5 }],
        },
        { ...mix, entries: [{ name: "Clap", pattern: clap, bars: 1 }] },
        {
          ...mix,
          muted: true,
          entries: [{ name: "Muted", pattern: clap, bars: 1 }],
        },
      ],
      120,
    );
    const [conductor, first, second, muted] = midiTracks(file);
    expect(conductor.microsecondsPerBeat).toBe(500000);
    expect(conductor.hits).toEqual([]);
    expect(first.name).toBe("Track 1");
    expect(first.hits).toEqual([
      [180, 42, 127],
      [1872, 36, 64],
      [3792, 36, 64],
    ]);
    expect(second.name).toBe("Track 2");
    expect(second.hits).toEqual([[0, 39, 127]]);
    expect(muted.name).toBe("Track 3");
    expect(muted.hits).toEqual([]);
    expect([conductor, first, second, muted].map((track) => track.end)).toEqual(
      [5760, 5760, 5760, 5760],
    );
  });
  it("restores the active loop length and exports audible notes with their effective velocities", () => {
    const source = generate("House", undefined, 32);
    source.volumes.fill(1);
    source.muted[1] = true;
    source.velocities = source.rows.map((row) => row.map(() => 1));
    source.velocities[0][0] = 0.5;
    const midiBytes = exportPatternMidi(source, 120);
    const tempoEvent = [...midiBytes.slice(22, 29)];
    expect(tempoEvent).toEqual([0, 0xff, 0x51, 3, 7, 161, 32]);
    const { pattern } = importPatternMidi(midiBytes, "House");
    expect(pattern.steps).toBe(32);
    expect(pattern.rows[0][16]).toBe(true);
    expect(pattern.rows[1].some(Boolean)).toBe(false);
    expect(pattern.rows[0][32]).toBe(false);
    expect(pattern.velocities?.[0][0]).toBe(64 / 127);
  });

  it("handles type 1 and running status, merges quantized hits, and counts unmapped percussion", () => {
    const bytes = midi(
      [0, 0xff, 0x2f, 0],
      [11, 0x99, 36, 70, 1, 36, 100, 0, 99, 55, 0, 0xff, 0x2f, 0],
    );
    const { pattern, hits, merged, skipped } = importPatternMidi(
      bytes,
      "Techno",
    );
    expect({ hits, merged, skipped }).toEqual({
      hits: 2,
      merged: 0,
      skipped: 1,
    });
    expect(pattern.rows[0].slice(0, 2)).toEqual([true, true]);
    const duplicate = midi([0, 0x99, 36, 70, 2, 36, 100, 0, 0xff, 0x2f, 0]);
    const combined = importPatternMidi(duplicate, "House");
    expect(combined.merged).toBe(1);
    expect(combined.pattern.velocities?.[0][0]).toBe(100 / 127);
  });

  it("rejects truncated data, non-4/4 files and unsupported percussion", () => {
    const valid = midi([0, 0x99, 36, 100, 0, 0xff, 0x2f, 0]);
    expect(() => importPatternMidi(valid.slice(0, -1), "House")).toThrow(
      "Truncated MIDI track",
    );
    const oddMeter = midi([0, 0xff, 0x58, 4, 3, 2, 24, 8, 0, 0xff, 0x2f, 0]);
    expect(() => importPatternMidi(oddMeter, "House")).toThrow("4/4");
    const melody = midi([0, 0x90, 36, 100, 0, 0xff, 0x2f, 0]);
    expect(() => importPatternMidi(melody, "House")).toThrow("channel 10");
  });
});
