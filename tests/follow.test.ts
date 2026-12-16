import { describe, it, expect } from "vitest";
import { canFollow, followPlan } from "../packages/audio-engine/follow";
import { beatAt } from "../packages/audio-engine/grid";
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
  it("refuses unsupported master tempos and missing grids", () => {
    expect(canFollow(track, 120)).toBe(true);
    expect(canFollow(track, 160)).toBe(false);
    expect(() => followPlan(track, 0, 0, 160, 20, null)).toThrow();
    expect(canFollow({ ...track, bpm: null }, 120)).toBe(false);
  });
});
