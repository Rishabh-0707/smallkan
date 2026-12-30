import { expect, it } from "vitest";
import { detectPhraseBoundaries } from "../packages/audio-engine/phrases";
import { beatAt } from "../packages/audio-engine/grid";
import { suggestEntryWindows } from "../packages/intelligence/entry-windows";
import { compareBlend } from "../packages/intelligence/blend-plan";
import type { Track } from "../packages/music-library/types";

const track = {
  bpm: 120,
  firstBeat: 0.2,
  tempoChanges: [{ time: 6.2, bpm: 100 }],
} as Track;

function fixture(
  amplitude: (beat: number) => number,
  frequency: (beat: number) => number = () => 190,
) {
  const sampleRate = 8000,
    duration = 40,
    length = sampleRate * duration;
  const pcm = new Float32Array(length);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const beat = beatAt(track, i / sampleRate);
    pcm[i] = amplitude(beat) * Math.sin(phase);
    phase += (2 * Math.PI * frequency(beat)) / sampleRate;
  }
  return {
    sampleRate,
    duration,
    length,
    numberOfChannels: 1,
    getChannelData: () => pcm,
  };
}

it("detects sustained level and texture changes on a variable grid", () => {
  expect(
    detectPhraseBoundaries(
      track,
      fixture((beat) => (beat < 12 ? 0.1 : 0.3)),
    ),
  ).toEqual([12]);
  expect(
    detectPhraseBoundaries(
      track,
      fixture(
        () => 0.2,
        (beat) => (beat < 20 ? 190 : 610),
      ),
    ),
  ).toEqual([20]);
});

it("returns no markers for steady audio, a single-bar accent, or an unknown beat origin", () => {
  expect(
    detectPhraseBoundaries(
      track,
      fixture(() => 0.2),
    ),
  ).toEqual([]);
  expect(
    detectPhraseBoundaries(
      track,
      fixture((beat) => (beat >= 12 && beat < 16 ? 0.5 : 0.2)),
    ),
  ).toEqual([]);
  expect(
    detectPhraseBoundaries(
      { ...track, firstBeat: null },
      fixture((beat) => (beat < 12 ? 0.1 : 0.3)),
    ),
  ).toEqual([]);
});

it("uses measured level and phrase evidence to pick an upcoming downbeat on a changing grid", () => {
  const rms = Float32Array.from({ length: 400 }, (_, bin) =>
    bin < 62 ? 0.3 : 0.1,
  );
  const withPhrase = suggestEntryWindows(track, 40, rms, [12], 2.2, "reset");
  expect(withPhrase.nextTrack).toMatchObject({
    beat: 12,
    at: 6.2,
    phrase: true,
  });
  expect(withPhrase.beatLayer?.levelChangeDb).toBeCloseTo(-9.54, 2);
  expect(withPhrase.beatLayer?.quieter).toBe(true);
  const audioOnly = suggestEntryWindows(track, 40, rms, [], 2.2, "reset");
  expect(audioOnly.nextTrack).toMatchObject({ beat: 12, phrase: false });
  expect(
    suggestEntryWindows(track, 40, rms, [12], 6.3, "reset").nextTrack,
  ).toBeNull();

  const lift = Float32Array.from({ length: 400 }, (_, bin) =>
    bin < 62 ? 0.1 : 0.3,
  );
  const build = suggestEntryWindows(track, 40, lift, [12], 2.2, "build");
  expect(build.nextTrack?.beat).toBe(12);
  expect(build.beatLayer).toMatchObject({ beat: 8, quieter: true });
});

it("keeps timing unknown without a known grid or supporting audio evidence", () => {
  const flat = new Float32Array(400).fill(0.2);
  expect(suggestEntryWindows(track, 40, flat, [], 2.2, "hold")).toMatchObject({
    nextTrack: null,
    beatLayer: null,
  });
  expect(
    suggestEntryWindows(track, 40, flat, [12], 2.2, "hold").nextTrack,
  ).toMatchObject({ phrase: true, levelChangeDb: expect.closeTo(0) });
  expect(
    suggestEntryWindows(track, 40, new Float32Array(400), [12], 2.2, "hold")
      .nextTrack,
  ).toBeNull();
  expect(
    suggestEntryWindows(
      { ...track, firstBeat: null },
      40,
      flat,
      [12],
      2.2,
      "hold",
    ).nextTrack,
  ).toBeNull();
  expect(
    suggestEntryWindows(track, 40, flat, [12, 64], 2.2, "hold").nextTrack?.beat,
  ).toBe(12);
});

it("pairs phrase starts using both source envelopes and leaves room for an audible preview", () => {
  const makeSource = (
    id: string,
    phraseBeats: number[],
    level: (time: number) => number,
  ) => ({
    track: { ...track, id, bpm: 120, firstBeat: 0, tempoChanges: undefined },
    duration: 40,
    phraseBeats,
    rms: Float32Array.from({ length: 400 }, (_, bin) => level(bin / 10)),
  });
  const outgoing = makeSource("out", [24], (time) => (time < 12 ? 0.3 : 0.12));
  const incoming = makeSource("in", [8], (time) => (time < 4 ? 0 : 0.12));
  const clock = { rate: 1, followBpm: null };
  expect(compareBlend(outgoing, incoming, 0, clock)).toMatchObject({
    outAt: 12,
    inAt: 4,
    outPhrase: true,
    inPhrase: true,
    seconds: 8,
    inRate: 1,
  });
  const moved = makeSource("other", [16], (time) => (time < 8 ? 0 : 0.12));
  expect(compareBlend(outgoing, moved, 0, clock)?.inAt).toBe(8);
  expect(compareBlend(outgoing, incoming, 31, clock)).toBeNull();
  expect(
    compareBlend(outgoing, { ...incoming, rms: new Float32Array(400) }, 0, clock),
  ).toBeNull();
});
