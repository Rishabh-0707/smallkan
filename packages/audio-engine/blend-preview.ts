import { handoffCurves, type ReviewedBlendTiming } from "./handoff";
import type { DeckID } from "../music-library/types";

export function playBlendPreview(
  context: AudioContext,
  from: DeckID,
  buffers: Record<DeckID, AudioBuffer>,
  timing: ReviewedBlendTiming,
  cross: number,
  finished: () => void,
) {
  const start = context.currentTime + 0.05;
  const end = start + timing.seconds;
  const curves = handoffCurves(from, cross);
  const output = context.createGain();
  output.gain.setValueAtTime(0, start);
  output.gain.linearRampToValueAtTime(0.25, start + 0.035);
  output.gain.setValueAtTime(0.25, end - 0.08);
  output.gain.linearRampToValueAtTime(0, end);
  output.connect(context.destination);
  const nodes = (["A", "B"] as const).map((id) => {
    const source = context.createBufferSource();
    const gain = context.createGain();
    const outgoing = id === from;
    source.buffer = buffers[id];
    source.playbackRate.value = outgoing ? timing.outRate : timing.inRate;
    gain.gain.setValueCurveAtTime(curves[id], start, timing.seconds);
    source.connect(gain).connect(output);
    return { source, gain, offset: outgoing ? timing.outAt : timing.inAt };
  });
  let remaining = nodes.length;
  let active = true;
  const close = (stop: boolean) => {
    if (!active) return;
    active = false;
    for (const { source, gain } of nodes) {
      source.onended = null;
      if (stop) source.stop();
      source.disconnect();
      gain.disconnect();
    }
    output.disconnect();
    finished();
  };
  for (const { source, offset } of nodes) {
    source.onended = () => {
      if (--remaining === 0) close(false);
    };
    source.start(start, offset);
    source.stop(end);
  }
  return () => close(true);
}
