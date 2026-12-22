import { it, expect } from "vitest";
import {
  generate,
  normalizePattern,
  validPattern,
  stepLevel,
} from "../packages/beat-engine/pattern";
it("restores old patterns at full velocity/chance and preserves hidden-bar values", () => {
  const old = generate("House");
  const normalized = normalizePattern(old);
  expect(normalized.velocities?.[0][0]).toBe(1);
  expect(normalized.probabilities?.[0][63]).toBe(1);
  normalized.velocities![0][63] = 0.24;
  normalized.probabilities![0][63] = 0.42;
  const shorter = normalizePattern({ ...normalized, steps: 16 });
  expect(normalizePattern({ ...shorter, steps: 64 }).velocities?.[0][63]).toBe(
    0.24,
  );
  const copy = normalizePattern(normalized);
  copy.velocities![0][63] = 1;
  expect(normalized.velocities![0][63]).toBe(0.24);
  const legacy = {
    ...old,
    rows: old.rows.map((r) => r.slice(0, 16)),
    velocities: old.rows.map((r) => r.slice(0, 16).map((_, i) => i / 16)),
  };
  expect(normalizePattern(legacy).velocities![0][31]).toBe(15 / 16);
});
it("applies velocity times volume, chance endpoints and mute/solo without changing stored notes", () => {
  const p = normalizePattern(generate("House"));
  p.volumes[0] = 0.8;
  p.velocities![0][0] = 0.25;
  expect(stepLevel(p, 0, 0)).toBe(0.2);
  p.probabilities![0][0] = 0;
  expect(stepLevel(p, 0, 0)).toBe(0);
  expect(p.rows[0][0]).toBe(true);
  p.probabilities![0][0] = 1;
  p.muted[0] = true;
  expect(stepLevel(p, 0, 0)).toBe(0);
  p.muted[0] = false;
  p.solo = 1;
  expect(stepLevel(p, 0, 0)).toBe(0);
});
it("keeps chance decisions stable during replanning and varies across cycles/seeds", () => {
  const p = normalizePattern(generate("House"));
  p.probabilities![0][0] = 0.5;
  const first = Array.from({ length: 128 }, (_, i) => stepLevel(p, 0, i * 16));
  expect(first.some((x) => x > 0)).toBe(true);
  expect(first.some((x) => x === 0)).toBe(true);
  expect(
    Array.from({ length: 128 }, (_, i) => stepLevel(p, 0, i * 16)),
  ).toEqual(first);
  expect(
    Array.from({ length: 128 }, (_, i) =>
      stepLevel({ ...p, chanceSeed: 1 }, 0, i * 16),
    ),
  ).not.toEqual(first);
  for (const bad of [
    { ...p, chanceSeed: -1 },
    { ...p, velocities: [[1]] },
    { ...p, probabilities: p.rows.map((r) => r.map(() => NaN)) },
  ])
    expect(validPattern(bad)).toBe(false);
});
