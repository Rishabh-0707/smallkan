import { expect, it } from "vitest";
import {
  CoachCapture,
  coachSampleLimit,
  peakCoachDrift,
  readCoachTimeline,
} from "../packages/intelligence/coach-timeline";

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
