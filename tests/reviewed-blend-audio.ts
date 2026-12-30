import { WebAudioEngine } from "../packages/audio-engine/engine";
import { playBlendPreview } from "../packages/audio-engine/blend-preview";
import { registerKeyLock } from "../packages/audio-engine/key-lock";
import { beatAt } from "../packages/audio-engine/grid";
import { reviewedTiming } from "../packages/audio-engine/reviewed-timing";
import type { Track } from "../packages/music-library/types";

const base: Track = {
  id: "reference",
  title: "Reference",
  artist: "",
  genre: "",
  duration: 18,
  bpm: 116,
  key: null,
  firstBeat: 0,
  source: "practice",
  status: "Manual",
  tempoChanges: [
    { time: 3.3, bpm: 104 },
    { time: 6.6, bpm: 126 },
  ],
};
const next: Track = {
  ...base,
  id: "incoming",
  title: "Incoming",
  bpm: 110,
  tempoChanges: [
    { time: 1.4, bpm: 116 },
    { time: 4.3, bpm: 112 },
    { time: 7, bpm: 122 },
  ],
};
const frequencies = [440, 660];
function fixture(context: BaseAudioContext, channel: number) {
  const buffer = context.createBuffer(
    2,
    context.sampleRate * 18,
    context.sampleRate,
  );
  const data = buffer.getChannelData(channel);
  for (let frame = 0; frame < data.length; frame++) {
    data[frame] =
      0.2 *
      Math.sin(
        (2 * Math.PI * frequencies[channel] * frame) / context.sampleRate,
      );
  }
  return buffer;
}
function pitch(data: Float32Array, rate: number, expected: number) {
  let first = -1,
    last = 0,
    crossings = 0;
  for (let i = 1; i < data.length; i++) {
    if (data[i - 1] < 0 && data[i] >= 0) {
      if (first < 0) first = i;
      last = i;
      crossings++;
    }
  }
  const frequency = (rate * (crossings - 1)) / (last - first);
  if (
    !Number.isFinite(frequency) ||
    Math.abs(frequency - expected) > expected * 0.018
  )
    throw Error(`Expected key-locked ${expected} Hz, measured ${frequency} Hz`);
  return frequency;
}

export async function verifyReviewedBlendAudio() {
  const timing = reviewedTiming(base, next, 4, 0, {
    rate: 1,
    followBpm: null,
  })!;
  if (timing.checkpoints.length < 5 || timing.maxBpm <= timing.minBpm)
    throw Error(
      "Fixture must contain tempo changes from both tracks during the blend",
    );
  const sr = 48000;
  const preview = new OfflineAudioContext(2, sr * 12, sr);
  await registerKeyLock(preview);
  let previewFailed = false;
  playBlendPreview(
    preview,
    "A",
    { A: fixture(preview, 0), B: fixture(preview, 1) },
    base,
    timing,
    { A: true, B: true },
    0.35,
    () => {},
    () => {
      previewFailed = true;
    },
  );
  const rendered = await preview.startRendering();
  if (previewFailed) throw Error("Key lock failed during blend preview");
  const previewHz = frequencies.map((frequency, channel) =>
    [1.8, 3.4, 5.5].map((time) =>
      pitch(
        rendered
          .getChannelData(channel)
          .subarray(Math.floor(sr * time), Math.floor(sr * (time + 0.25))),
        sr,
        frequency,
      ),
    ),
  );

  const engine = new WebAudioEngine();
  try {
    await engine.resumeAudio();
    engine.volume(0);
    const { A, B } = engine.channels;
    A.install(base, fixture(engine.ctx, 0));
    B.install(next, fixture(engine.ctx, 1));
    await engine.setKeyLock("A", true);
    await engine.setKeyLock("B", true);
    const meters = [A, B].map((channel) => {
      const analyser = engine.ctx.createAnalyser();
      analyser.fftSize = 4096;
      channel.vol.connect(analyser);
      return analyser;
    });
    await engine.toggle("A");
    let finished = false;
    engine.scheduleReviewedBlend("A", timing, () => {
      finished = true;
    });
    const start = A.audibleTimeAt(timing.outAt);
    const end = A.audibleTimeAt(timing.checkpoints.at(-1)!.outAt);
    let maxPhaseError = 0;
    let checks = 0;
    const liveHz: number[][] = [];
    const pitchTimes = [1.8, 3.4, 5.5];
    const deadline =
      performance.now() + (end - engine.ctx.currentTime + 4) * 1000;
    while (!finished && performance.now() < deadline) {
      const clock = engine.ctx.currentTime;
      if (clock > start + 0.12 && clock < end - 0.05) {
        const outBeat = beatAt(base, A.audiblePositionAt(clock)) - 4;
        const inBeat = beatAt(next, B.audiblePositionAt(clock));
        maxPhaseError = Math.max(maxPhaseError, Math.abs(outBeat - inBeat));
        if (clock - start >= (pitchTimes[0] ?? Infinity)) {
          pitchTimes.shift();
          liveHz.push(
            meters.map((analyser, i) => {
              const data = new Float32Array(analyser.fftSize);
              analyser.getFloatTimeDomainData(data);
              return pitch(data, engine.ctx.sampleRate, frequencies[i]);
            }),
          );
        }
        checks++;
      }
      await new Promise((resolve) => setTimeout(resolve, 33));
    }
    if (
      !finished ||
      checks < 50 ||
      maxPhaseError > 0.02 ||
      liveHz.length !== 3 ||
      A.playing ||
      !B.playing ||
      !B.keyLock ||
      engine.cross !== 1
    )
      throw Error(
        `Reviewed blend failed phase or completion checks: ${JSON.stringify({ finished, checks, maxPhaseError, liveHz })}`,
      );
    return { previewHz, liveHz, maxPhaseError, checks };
  } finally {
    await engine.dispose();
  }
}
