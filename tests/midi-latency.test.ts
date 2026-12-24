import { expect, it } from "vitest";
import {
  estimateMidiOffset,
  midiCalibrationTap,
  midiRecordingTime,
} from "../packages/beat-engine/midi-latency";
import { quantizedStep } from "../packages/beat-engine/pattern";

it("collects one nearby tap per beat and estimates a median offset", () => {
  expect(midiCalibrationTap(4.06, 120, 0, 8)).toBeNull();
  expect(midiCalibrationTap(4.2, 120, 0, 7)).toBeNull();
  const taps = [0.06, 0.05, 0.05, 0.047, 0.05, 0.08, -0.14, 0.05].map(
    (delay, index) =>
      midiCalibrationTap(4 + index * 0.5 + delay, 120, 0, 7 + index)!,
  );
  expect(estimateMidiOffset(taps)).toBe(50);
});

it("moves recording time in either direction and keeps correction bounded", () => {
  expect(quantizedStep(0.1, 120, 0)).toBe(1);
  expect(quantizedStep(midiRecordingTime(0.1, 50), 120, 0)).toBe(0);
  expect(quantizedStep(midiRecordingTime(0.05, -50), 120, 0)).toBe(1);
  expect(midiRecordingTime(1, 999)).toBeCloseTo(0.85);
  expect(midiRecordingTime(1, NaN)).toBe(1);
});
