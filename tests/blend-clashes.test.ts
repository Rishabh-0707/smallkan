import { expect, it } from "vitest";
import type { Track } from "../packages/music-library/types";
import { analyseBlendClashes } from "../packages/intelligence/blend-clashes";
import { compareBlend } from "../packages/intelligence/blend-plan";

function source(id: string, cleanAfter = Infinity, tone?: "bass" | "wide") {
  const sampleRate = 8000;
  const duration = 40;
  const length = sampleRate * duration;
  const left = new Float32Array(length);
  const right = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const voice =
      (0.02 + 0.17 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 4 * t)) ** 2) *
      Math.sin(2 * Math.PI * 800 * t);
    const bass = 0.13 * Math.sin(2 * Math.PI * 85 * t);
    const clean = 0.16 * Math.sin(2 * Math.PI * 2700 * t);
    left[i] =
      tone === "bass"
        ? bass
        : tone === "wide"
          ? voice
          : t < cleanAfter
            ? bass + voice
            : clean;
    right[i] = tone === "wide" ? -left[i] : left[i];
  }
  const track = { id, title: id, bpm: 120, firstBeat: 0, duration } as Track;
  return {
    track,
    duration,
    rms: new Float32Array(400).fill(0.12),
    phraseBeats: [],
    buffer: {
      sampleRate,
      length,
      numberOfChannels: 2,
      getChannelData: (id: number) => (id ? right : left),
    },
  };
}
const clock = { rate: 1, followBpm: null };

it("flags synchronized bass and vocal-like midrange and offers a lower-risk playable cue", async () => {
  const a = source("out"),
    b = source("in", 15);
  const plan = compareBlend(a, b, 0, clock)!;
  const advice = await analyseBlendClashes(
    a,
    b,
    plan,
    0,
    0,
    new AbortController().signal,
  );
  expect(advice.primary.vocalBars).toContain(2);
  expect(advice.primary.bassBars).toContain(2);
  expect(advice.cleaner?.plan.inBeat).toBeGreaterThan(plan.inBeat);
  expect(advice.cleaner?.risks.vocalBars).toHaveLength(0);
  expect(advice.cleaner?.risks.bassBars).toHaveLength(0);
});

it.each(["bass", "wide"] as const)(
  "does not mistake %s-only overlap for a centered vocal",
  async (tone) => {
    const a = source("out", Infinity, tone),
      b = source("in", Infinity, tone);
    const advice = await analyseBlendClashes(
      a,
      b,
      compareBlend(a, b, 0, clock)!,
      0,
      0,
      new AbortController().signal,
    );
    expect(advice.primary.vocalBars).toHaveLength(0);
    expect(advice.primary.bassBars.length > 0).toBe(tone === "bass");
  },
);
