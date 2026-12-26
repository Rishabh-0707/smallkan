import { expect, it } from "vitest";
import { detectPhraseBoundaries } from "../packages/audio-engine/phrases";
import { beatAt } from "../packages/audio-engine/grid";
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
