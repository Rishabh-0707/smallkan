import { expect, it } from "vitest";
import {
  CoachCapture,
  coachExcerpt,
  coachLoopExcerpt,
  coachSampleLimit,
  interpolateReplay,
  peakCoachDrift,
  readCoachTimeline,
} from "../packages/intelligence/coach-timeline";

it("maps review beats to the recorded clock across tempo changes", () => {
  const anchors = [
    { beat: 0, seconds: 0 },
    { beat: 4, seconds: 2 },
    { beat: 8, seconds: 3 },
  ];
  expect(interpolateReplay(anchors, "beat", 2)).toBe(1);
  expect(interpolateReplay(anchors, "beat", 6)).toBe(2.5);
  expect(interpolateReplay(anchors, "seconds", 2.5)).toBe(6);
  expect(interpolateReplay(anchors, "beat", 8)).toBe(3);
  expect(interpolateReplay(anchors, "beat", 9)).toBeNull();
  expect(interpolateReplay(anchors, "beat", -1)).toBeNull();
  expect(coachLoopExcerpt(anchors, 3, { start: 2, end: 6 })).toEqual({
    start: 1,
    duration: 1.5,
  });
  expect(
    coachLoopExcerpt(anchors, 2.9, { start: 6, end: 8 })?.duration,
  ).toBeCloseTo(0.4);
  expect(coachLoopExcerpt(anchors, 3, { start: 4, end: 4 })).toBeNull();
  expect(coachLoopExcerpt(anchors, 3, { start: 2, end: 9 })).toBeNull();
});

it("clips replay excerpts to recorded audio and skips moments outside the capture", () => {
  expect(coachExcerpt(15, 5)).toEqual({ start: 3, duration: 4 });
  expect(coachExcerpt(15, 0.5)).toEqual({ start: 0, duration: 2.5 });
  expect(coachExcerpt(15, 15.1)?.duration).toBeCloseTo(1.9);
  expect(coachExcerpt(15, 16)).toBeNull();
  expect(coachExcerpt(0.2, 0.1)).toBeNull();
});

it("retains the measured peak and event offsets in a bounded long mix", () => {
  const capture = new CoachCapture(40);
  capture.sample({ beat: 39, phaseGap: 0.5, bpmGap: 8 });
  for (let i = 0; i <= 600; i++) {
    capture.sample({
      beat: 40 + i / 4,
      phaseGap: i === 91 ? 0.42 : 0.08,
      bpmGap: i === 95 ? 0.7 : 0.3,
    });
  }
  capture.bassSwap = 112.5 - capture.start;
  const timeline = capture.timeline(190, 39);
  expect(timeline.points.length).toBeLessThanOrEqual(coachSampleLimit);
  expect(peakCoachDrift(timeline.points)).toEqual({ beat: 22.75, gap: 0.42 });
  expect(capture.bpmGap).toBe(0.7);
  expect(timeline).toMatchObject({ duration: 150, marker: -1, bassSwap: 72.5 });
  expect(readCoachTimeline(JSON.parse(JSON.stringify(timeline)))).toEqual(
    timeline,
  );
  expect(readCoachTimeline({ ...timeline, bassSwap: 151 })).toBeNull();
  expect(
    readCoachTimeline({ ...timeline, points: [{ beat: 0, gap: 0.51 }] }),
  ).toBeNull();
});

it("keeps a missed bass swap unknown and accepts an immediate fader cut", () => {
  const capture = new CoachCapture(10);
  capture.sample({ beat: 10, phaseGap: 0.14, bpmGap: 0.1 });
  const timeline = capture.timeline(10, 14);
  expect(readCoachTimeline(timeline)).toEqual({
    openingBeat: 10,
    duration: 0,
    marker: 4,
    bassSwap: null,
    points: [{ beat: 0, gap: 0.14 }],
  });
});
