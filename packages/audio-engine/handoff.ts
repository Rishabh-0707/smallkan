import { crossGains } from "./math";
import { beatAt, timeAtBeat } from "./grid";
import type { Track } from "../music-library/types";

export function handoffCue(
  outgoing: Track,
  outgoingPosition: number,
  incoming: Track,
  latestCue: number,
  alignPhrases = false,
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
  // Use the earliest matching cue inside the media. A short intro or fade
  // may leave room for a beat match only.
  for (const beats of alignPhrases ? [16, 1] : [1]) {
    const beat =
      outgoingBeat +
      beats * Math.ceil((introBeat - outgoingBeat - 1e-9) / beats);
    const cue = Math.max(0, timeAtBeat(incoming, beat));
    if (cue < latestCue) return cue;
  }
  return 0;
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
export function handoffCurves(from: "A" | "B") {
  const a = new Float32Array(129),
    b = new Float32Array(129);
  for (let i = 0; i < a.length; i++) {
    const g = crossGains(from === "A" ? i / 128 : 1 - i / 128);
    a[i] = g[0];
    b[i] = g[1];
  }
  return { A: a, B: b };
}
