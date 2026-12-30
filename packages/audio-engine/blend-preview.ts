import { handoffCurves } from "./handoff";
import { linearFollowPlan } from "./follow";
import { KeyLockNode } from "./key-lock";
import { keyLockDelayFrames } from "./key-lock-timing";
import {
  alignReviewedRates,
  timeAtSourceOffset,
  type ReviewedBlendTiming,
} from "./reviewed-timing";
import type { DeckID, Track } from "../music-library/types";

export function playBlendPreview(
  context: BaseAudioContext,
  from: DeckID,
  buffers: Record<DeckID, AudioBuffer>,
  reference: Track,
  timing: ReviewedBlendTiming,
  keyLocks: Record<DeckID, boolean>,
  cross: number,
  finished: () => void,
  failed: () => void,
) {
  const to = from === "A" ? "B" : "A";
  const delay = keyLockDelayFrames(context.sampleRate) / context.sampleRate;
  const preroll = (id: DeckID) => (keyLocks[id] ? delay : 0);
  const start =
    context.currentTime + 0.05 + Math.max(preroll(from), preroll(to));
  const outStart = start - preroll(from);
  const outRates =
    timing.clock.followBpm === null
      ? [{ time: outStart, offset: timing.outAt, rate: timing.clock.rate }]
      : linearFollowPlan(
          reference,
          timing.outAt,
          outStart,
          timing.clock.followBpm,
          buffers[from].duration,
          context.sampleRate,
        );
  const referenceTime = (at: number) =>
    timeAtSourceOffset(outRates, at) + preroll(from);
  const end = referenceTime(timing.checkpoints.at(-1)!.outAt);
  const inRates = alignReviewedRates(
    timing,
    referenceTime,
    preroll(to),
    context.sampleRate,
  );
  const curves = handoffCurves(from, cross);
  const output = context.createGain();
  output.gain.value = 0;
  output.gain.setValueAtTime(0, start);
  output.gain.linearRampToValueAtTime(0.25, start + 0.035);
  output.gain.setValueAtTime(0.25, end - 0.08);
  output.gain.linearRampToValueAtTime(0, end);
  output.connect(context.destination);
  const nodes = (["A", "B"] as const).map((id) => {
    const source = context.createBufferSource();
    const gain = context.createGain();
    const rates = id === from ? outRates : inRates;
    const first = rates[0];
    source.buffer = buffers[id];
    source.playbackRate.value = first.rate;
    const key = keyLocks[id] ? new KeyLockNode(context, first.time) : null;
    if (key) {
      key.rate.value = first.rate;
      source.connect(key).connect(gain);
    } else source.connect(gain);
    for (const point of rates) {
      source.playbackRate.setValueAtTime(point.rate, point.time);
      key?.rate.setValueAtTime(point.rate, point.time);
    }
    gain.gain.setValueCurveAtTime(curves[id], start, end - start);
    gain.connect(output);
    return { source, gain, key, first };
  });
  let remaining = nodes.length;
  let active = true;
  const close = (stop: boolean) => {
    if (!active) return;
    active = false;
    for (const { source, gain, key } of nodes) {
      source.onended = null;
      if (stop) source.stop();
      source.disconnect();
      gain.disconnect();
      if (key) void key.dispose();
    }
    output.disconnect();
    finished();
  };
  for (const { source, key, first } of nodes) {
    source.onended = () => {
      if (--remaining === 0) close(false);
    };
    key?.addEventListener(
      "processorerror",
      () => {
        if (!active) return;
        close(true);
        failed();
      },
      { once: true },
    );
    source.start(first.time, first.offset);
    source.stop(end);
  }
  return () => close(true);
}
