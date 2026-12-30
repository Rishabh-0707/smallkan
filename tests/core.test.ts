import { describe, it, expect } from "vitest";
import {
  position,
  makeRegion,
  crossGains,
} from "../packages/audio-engine/math";
import {
  generate,
  validPattern,
  voices,
} from "../packages/beat-engine/pattern";
import { rank, transition, harmonic } from "../packages/intelligence/rules";
import { recommendBeat, recommendTracks } from "../packages/intelligence/live-guide";
import type { Track } from "../packages/music-library/types";
const track: Track = {
  id: "a",
  title: "A",
  artist: "",
  status: "Score",
  firstBeat: 0,
  genre: "House",
  source: "practice",
  bpm: 120,
  key: "A minor",
  duration: 64,
};
describe("transport", () => {
  it("uses equal power gains throughout the fade", () => {
    for (const x of [-1, 0, 0.2, 0.5, 0.8, 1, 2]) {
      const [a, b] = crossGains(x);
      expect(a * a + b * b).toBeCloseTo(1);
    }
    expect(crossGains(-1)).toEqual([1, 0]);
    expect(crossGains(2)[0]).toBeCloseTo(0);
  });
  it("preserves phase and clamps the end", () => {
    expect(position(8, 4, 1.25, 60, null)).toBe(13);
    expect(position(13, 0, 0.75, 60, null)).toBe(13);
    expect(position(13, 100, 1, 60, null)).toBe(60);
  });
  it("wraps after multiple loop cycles", () => {
    expect(position(9, 32, 1, 60, { start: 8, end: 10 })).toBe(9);
  });
  it("snaps loops and clips to the final sample interval", () => {
    expect(makeRegion(2.4, 4, 120, 3)).toEqual({ start: 2, end: 3 });
    expect(makeRegion(0, 4, 0, 3)).toBeNull();
    expect(makeRegion(1.3, 1, 120, 3, 0.2)).toEqual({ start: 1.2, end: 1.7 });
  });
});
describe("musical rules", () => {
  it("ranks by the live tempo, selected direction, recent plays and supported rate range", () => {
    const same = { ...track, id: "same", bpm: 100 };
    const faster = { ...track, id: "faster", bpm: 106 };
    const slower = { ...track, id: "slower", bpm: 94 };
    const nearby = { ...track, id: "nearby", bpm: 102 };
    const outOfRange = { ...track, id: "far", bpm: 145 };
    const unknown = { ...track, id: "unknown", bpm: null, key: "C unknown" };
    const library = [track, same, faster, slower, outOfRange, unknown];
    expect(recommendTracks(track, 100, library, "hold", new Set())[0].track).toBe(same);
    expect(recommendTracks(track, 100, library, "build", new Set())[0].track).toBe(faster);
    expect(recommendTracks(track, 100, library, "reset", new Set())[0].track).toBe(slower);
    expect(recommendTracks(track, 100, library, "hold", new Set(["same"])).at(-1))
      .toMatchObject({ track: outOfRange, inRange: false });
    const fresh = recommendTracks(track, 100, [...library, nearby], "hold", new Set(["same"]));
    expect(fresh[0].track).toBe(nearby);
    expect(fresh.some(({ track }) => track.id === unknown.id)).toBe(false);
  });
  it("suggests distinct editable percussion layers from the track genre", () => {
    const hold = recommendBeat("Deep house", "hold").pattern;
    const build = recommendBeat("Deep house", "build").pattern;
    const reset = recommendBeat("Deep house", "reset").pattern;
    expect(hold.genre).toBe("House");
    expect(hold.rows[0].some(Boolean)).toBe(false);
    expect(hold.rows[3][4]).toBe(false);
    expect(build.rows[3][4]).toBe(true);
    expect(reset.rows[2].slice(0, 16).filter(Boolean)).toHaveLength(2);
    expect(recommendBeat("UK GARAGE", "hold").pattern.genre).toBe("UK garage");
  });
  it("ranks candidates and explains available dimensions", () => {
    const near = { ...track, id: "b", bpm: 122, key: "C major" },
      far = { ...track, id: "c", bpm: 170, key: null };
    const ranked = rank(track, [track, far, near]);
    expect(ranked.map((r) => r.track.id)).toEqual(["b", "c"]);
    expect(ranked[0].reasons).toContain("2 BPM apart");
  });
  it("uses only shared features", () => {
    expect(
      rank({ ...track, key: null }, [{ ...track, id: "b", key: null }])[0]
        .score,
    ).toBe(1);
    expect(
      rank({ ...track, key: null, bpm: null }, [{ ...track, id: "b" }]),
    ).toEqual([]);
  });
  it("distinguishes relative and distant keys", () => {
    expect(harmonic("A minor", "C major")).toBe(1);
    expect(harmonic("A minor", "F# major")).toBeLessThan(0.5);
    expect(harmonic("?", "C major")).toBeNull();
  });
  it("plans a four-bar blend within speed limits", () => {
    expect(transition(track, { ...track, bpm: 125 }, 1)).toMatchObject({
      seconds: 8,
      rate: 0.96,
    });
    expect(transition(track, { ...track, bpm: 80 }, 1)).toBeNull();
  });
  it("uses deterministic editable sixteen-step patterns", () => {
    const p = generate("House", 7);
    expect(p).toEqual(generate("House", 7));
    expect(p).not.toEqual(generate("House", 8));
    expect(p.rows.length).toBe(voices.length);
    expect(validPattern(p)).toBe(true);
    expect(validPattern({ ...p, rows: [[]] })).toBe(false);
    expect(validPattern({ ...p, solo: 17 })).toBe(false);
  });
});
