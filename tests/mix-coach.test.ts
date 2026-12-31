import { expect, it } from "vitest";
import {
  measureMix,
  readMixPractice,
} from "../packages/intelligence/mix-coach";
import type { Track } from "../packages/music-library/types";

it("measures audible phase and tempo using the point in each grid", () => {
  const track = {
    bpm: 120,
    firstBeat: 0,
    tempoChanges: [{ time: 2, bpm: 100 }],
  } as Track;
  const next = { ...track, bpm: 125, tempoChanges: [] };
  const reference = { track, position: 2, rate: 1.2 };
  const incoming = { track: next, position: 0.48 * 5 + 0.048, rate: 0.96 };
  expect(measureMix(reference, incoming)).toMatchObject({
    beat: 4,
    bpmGap: 0,
    phaseGap: expect.closeTo(0.1),
  });
  expect(
    measureMix(reference, { ...incoming, track: { ...next, firstBeat: null } }),
  ).toBeNull();
});

it("records a manual overlap and measures its duration, alignment, and low-EQ action", () => {
  const start = readMixPractice(null, {
    beat: 32,
    phaseGap: 0.05,
    bpmGap: 0.15,
    phrase: true,
    previousCross: 0,
    cross: 0.2,
    bassCut: false,
  });
  expect(start.result).toBeNull();
  const middle = readMixPractice(start.attempt, {
    beat: 40,
    phaseGap: 0.2,
    bpmGap: 0.5,
    phrase: false,
    previousCross: 0.2,
    cross: 0.5,
    bassCut: true,
  });
  const finish = readMixPractice(middle.attempt, {
    beat: 48,
    phaseGap: 0.02,
    bpmGap: 0.12,
    phrase: false,
    previousCross: 0.5,
    cross: 1,
    bassCut: false,
  });
  expect(finish).toEqual({
    attempt: null,
    result: {
      startBeat: 32,
      lastBeat: 48,
      phaseGap: 0.2,
      bpmGap: 0.5,
      phrase: true,
      bassCut: true,
    },
  });
  expect(
    readMixPractice(null, {
      beat: 48,
      phaseGap: 0,
      bpmGap: 0,
      phrase: null,
      previousCross: 0.5,
      cross: 1,
      bassCut: false,
    }).result,
  ).toBeNull();
});
