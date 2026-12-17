import { describe, it, expect } from "vitest";
import {
  generate,
  validPattern,
  normalizePattern,
  patternSteps,
  stepTime,
  nextStepAt,
  soundingStepAt,
} from "../packages/beat-engine/pattern";
describe("multi-bar patterns", () => {
  it("restores legacy sixteen-step data with straight timing", () => {
    const current = generate("House"),
      legacy = {
        genre: current.genre,
        rows: current.rows.map((r) => r.slice(0, 16)),
        volumes: current.volumes,
        muted: current.muted,
        solo: null,
      };
    const restored = normalizePattern(legacy);
    expect(patternSteps(restored)).toBe(16);
    expect(restored.swing).toBe(0);
    expect(restored.rows[0].slice(16, 32)).toEqual(legacy.rows[0]);
  });
  it("keeps later-bar edits when shortening and expanding", () => {
    const pattern = generate("House", 4, 64);
    pattern.rows[0][63] = true;
    pattern.swing = 0.33;
    const shorter = normalizePattern({ ...pattern, steps: 16 });
    const restored = normalizePattern(
      JSON.parse(JSON.stringify({ ...shorter, steps: 64 })),
    );
    expect(restored.rows[0][63]).toBe(true);
    expect(restored.swing).toBe(0.33);
    expect(patternSteps(restored)).toBe(64);
  });
  it("rejects inconsistent note grids and invalid swing", () => {
    const p = generate("House");
    expect(validPattern({ ...p, swing: 0.51 })).toBe(false);
    expect(
      validPattern({
        ...p,
        rows: p.rows.map((r, i) => (i ? r : r.slice(0, 32))),
      }),
    ).toBe(false);
    expect(validPattern({ ...p, steps: 48 })).toBe(false);
    expect(
      validPattern({
        ...p,
        steps: 64,
        rows: p.rows.map((r) => r.slice(0, 16)),
      }),
    ).toBe(false);
  });
});
describe("swung musical clock", () => {
  it("delays offbeats while preserving beat and bar boundaries", () => {
    expect(stepTime(1, 120, 0, 0.5)).toBe(0.1875);
    expect(stepTime(2, 120, 0, 0.5)).toBe(0.25);
    expect(stepTime(16, 120, 0, 0.5)).toBe(2);
    expect(stepTime(64, 120, 0, 0.33)).toBe(8);
  });
  it("finds upcoming and currently sounding swung steps", () => {
    expect(nextStepAt(0.15, 120, 0, 0.5)).toBe(1);
    expect(soundingStepAt(0.15, 120, 0, 0.5)).toBe(0);
    expect(nextStepAt(0.2, 120, 0, 0.5)).toBe(2);
    expect(soundingStepAt(0.2, 120, 0, 0.5)).toBe(1);
    expect(nextStepAt(12.1, 120, 12, 0)).toBe(1);
  });
});
