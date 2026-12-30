import { describe, it, expect } from "vitest";
import {
  canFollow,
  followPlan,
  linearFollowPlan,
} from "../packages/audio-engine/follow";
import { beatAt, timeAtBeat } from "../packages/audio-engine/grid";
import {
  alignReviewedRates,
  reviewedTiming,
  timeAtSourceOffset,
} from "../packages/audio-engine/reviewed-timing";
import type { Track } from "../packages/music-library/types";
const track: Track = {
  id: "fixture",
  title: "Fixture",
  artist: "",
  genre: "",
  duration: 20,
  bpm: 120,
  key: null,
  firstBeat: 0,
  status: "Manual",
  source: "practice",
  tempoChanges: [
    { time: 2, bpm: 100 },
    { time: 6, bpm: 140 },
  ],
};
describe("continuous master following", () => {
  it("schedules exact source-boundary rates on the audio timeline", () => {
    const plan = followPlan(track, 1.9, 10, 120, 20, null, 1);
    expect(plan[0]).toEqual({ time: 10, offset: 1.9, rate: 1 });
    expect(plan[1].time).toBeCloseTo(10.1);
    expect(plan[1].offset).toBe(2);
    expect(plan[1].rate).toBe(1.2);
  });
  it("wraps variable-tempo loops without losing musical time", () => {
    const plan = followPlan(track, 5.9, 0, 120, 20, { start: 2, end: 6 }, 3);
    expect(plan[1].offset).toBe(2);
    expect(plan[1].rate).toBe(1.2);
    for (let i = 1; i < plan.length; i++)
      expect(plan[i].time).toBeGreaterThan(plan[i - 1].time);
    expect(beatAt(track, 6) - beatAt(track, 2)).toBeCloseTo((4 * 100) / 60);
  });
  it("plans the entire non-looping source from a future start at native rate boundaries", () => {
    const start = 10.001,
      sampleRate = 48000;
    const plan = linearFollowPlan(track, 0, start, 120, 20, sampleRate);
    expect(plan.map(({ rate }) => rate)).toEqual([1, 1.2, 120 / 140]);
    expect(plan[0].time).toBe(start);
    for (let i = 1; i < plan.length; i++) {
      const current = plan[i],
        previous = plan[i - 1];
      expect((current.time * sampleRate) / 128).toBeCloseTo(
        Math.round((current.time * sampleRate) / 128),
      );
      expect(current.offset).toBeCloseTo(
        previous.offset + (current.time - previous.time) * previous.rate,
      );
    }
    const last = plan[2];
    expect(last.time + (20 - last.offset) / last.rate).toBeCloseTo(
      start + 2 + 4 / 1.2 + 14 / (120 / 140),
      2,
    );
  });
  it("refuses unsupported master tempos and missing grids", () => {
    expect(canFollow(track, 120)).toBe(true);
    expect(canFollow(track, 160)).toBe(false);
    expect(() => followPlan(track, 0, 0, 160, 20, null)).toThrow();
    expect(canFollow({ ...track, bpm: null }, 120)).toBe(false);
  });
  it.each([null, 120])(
    "aligns every beat through both tempo maps (follow master %s)",
    (followBpm) => {
      const incoming = {
        ...track,
        bpm: 110,
        firstBeat: 0.3,
        tempoChanges: [
          { time: 1.8, bpm: 112 },
          { time: 4.3, bpm: 115 },
          { time: 7.4, bpm: 125 },
        ],
      };
      const timing = reviewedTiming(track, incoming, 0, 0, {
        rate: 1,
        followBpm,
      })!;
      const reference =
        followBpm === null
          ? (at: number) => 10.001 + at
          : (at: number) =>
              timeAtSourceOffset(
                linearFollowPlan(track, 0, 10.001, followBpm, 20, 48000),
                at,
              );
      const preroll = 0.2;
      const rates = alignReviewedRates(timing, reference, preroll, 48000);
      expect(rates.length).toBeGreaterThanOrEqual(4);
      expect(
        followBpm === null ? timing.maxBpm - timing.minBpm : timing.maxBpm,
      ).toBeCloseTo(followBpm === null ? 40 : 120);
      for (let beat = 0; beat <= 16; beat++) {
        const actual =
          timeAtSourceOffset(rates, timeAtBeat(incoming, beat)) + preroll;
        expect(
          Math.abs(actual - reference(timeAtBeat(track, beat))),
        ).toBeLessThan(128 / 48000);
      }
      expect(
        reviewedTiming(track, { ...incoming, bpm: 225 }, 0, 0, {
          rate: 1,
          followBpm,
        }),
      ).toBeNull();
    },
  );
});
