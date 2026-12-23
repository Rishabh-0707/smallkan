import { it, expect } from "vitest";
import {
  generate,
  normalizePattern,
  validPattern,
  quantizedStep,
  stepTime,
} from "../packages/beat-engine/pattern";
it("quantizes to nearest swung sixteenth with forward ties and wraps across bars", () => {
  expect(quantizedStep(0.08, 120, 0, 0.5)).toBe(0);
  expect(quantizedStep(0.12, 120, 0, 0.5)).toBe(1);
  expect(quantizedStep(0.09375, 120, 0, 0.5)).toBe(1);
  expect(quantizedStep(1.99, 120, 0, 0)).toBe(16);
  for (const step of [-2, 0, 1, 63, 64, 123])
    expect(quantizedStep(stepTime(step, 123, 10, 0.33), 123, 10, 0.33)).toBe(
      step,
    );
});
it("restores old instrument timing at zero and validates independent delays", () => {
  const p = normalizePattern(generate("House"));
  expect(p.microtiming).toEqual(Array(16).fill(0));
  p.microtiming![15] = 0.05;
  p.microtiming![0] = -0.05;
  const restored = normalizePattern(JSON.parse(JSON.stringify(p)));
  expect(restored.microtiming![15]).toBe(0.05);
  expect(restored.microtiming![0]).toBe(-0.05);
  restored.microtiming![15] = 0;
  expect(p.microtiming![15]).toBe(0.05);
  for (const timing of [
    [0],
    Array(16).fill(-0.051),
    Array(16).fill(0.051),
    Array(16).fill(NaN),
  ])
    expect(validPattern({ ...p, microtiming: timing })).toBe(false);
});
