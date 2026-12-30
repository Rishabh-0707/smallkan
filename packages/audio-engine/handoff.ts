import { crossGains } from "./math";
import { beatAt, timeAtBeat } from "./grid";
import type { Track } from "../music-library/types";

export function handoffCue(
  outgoing: Track,
  outgoingPosition: number,
  incoming: Track,
  latestCue: number,
  alignPhrases = false,
  outgoingPhrases: readonly number[] = [],
  incomingPhrases: readonly number[] = [],
) {
  if (
    !outgoing.bpm ||
    outgoing.firstBeat === null ||
    !incoming.bpm ||
    incoming.firstBeat === null
  )
    return 0;
  const outgoingBeat = beatAt(outgoing, outgoingPosition);
  const introBeat = beatAt(incoming, 0);
  const cueFor = (phase: number, beats: number) => {
    const beat = phase + beats * Math.ceil((introBeat - phase - 1e-9) / beats);
    return Math.max(0, timeAtBeat(incoming, beat));
  };
  if (alignPhrases) {
    let outgoingAnchor = 0;
    let distance = 48;
    for (const marker of outgoingPhrases) {
      if (Math.abs(marker - outgoingBeat) >= distance) continue;
      distance = Math.abs(marker - outgoingBeat);
      outgoingAnchor = marker;
    }
    const incomingAnchor =
      incomingPhrases.find((marker) => marker - introBeat <= 32) ?? 0;
    const detectedCue = cueFor(
      outgoingBeat - outgoingAnchor + incomingAnchor,
      16,
    );
    if (detectedCue < latestCue) return detectedCue;
    const gridCue = cueFor(outgoingBeat, 16);
    if (gridCue < latestCue) return gridCue;
  }
  // Use the earliest matching cue inside the media. A short intro or fade
  // may leave room for a beat match only.
  const cue = cueFor(outgoingBeat, 1);
  return cue < latestCue ? cue : 0;
}
export function handoffPlan(
  now: number,
  end: number,
  seconds: number,
  preroll = 0,
) {
  if (
    ![now, end, seconds, preroll].every(Number.isFinite) ||
    preroll < 0 ||
    seconds < 0 ||
    seconds > 8 ||
    end - now < 0.15 + preroll
  )
    throw Error("Insufficient handoff scheduling lead");
  const duration = Math.min(seconds, Math.max(0, end - now - 0.1 - preroll));
  return { start: end - duration, end, duration };
}
export interface ReviewedBlendTiming {
  outAt: number;
  inAt: number;
  outRate: number;
  inRate: number;
  seconds: number;
}

export function handoffCurves(from: "A" | "B", initialCross = from === "A" ? 0 : 1) {
  const a = new Float32Array(129),
    b = new Float32Array(129),
    finalCross = from === "A" ? 1 : 0;
  for (let i = 0; i < a.length; i++) {
    const g = crossGains(initialCross + (finalCross - initialCross) * i / 128);
    a[i] = g[0];
    b[i] = g[1];
  }
  return { A: a, B: b };
}
