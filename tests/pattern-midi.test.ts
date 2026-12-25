import { describe, expect, it } from "vitest";
import { generate } from "../packages/beat-engine/pattern";
import {
  exportPatternMidi,
  importPatternMidi,
} from "../packages/beat-engine/pattern-midi";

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
