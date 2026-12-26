import { tempoAt } from "./grid";
import type { Track } from "../music-library/types";
import type { Region } from "./math";
export interface RatePoint {
  time: number;
  offset: number;
  rate: number;
}
export function canFollow(track: Track, bpm: number) {
  return (
    !!track.bpm &&
    [track.bpm, ...(track.tempoChanges ?? []).map((p) => p.bpm)].every(
      (tempo) => bpm / tempo >= 0.75 && bpm / tempo <= 1.25,
    )
  );
}
export function followPlan(
  track: Track,
  offset: number,
  time: number,
  bpm: number,
  duration: number,
  loop: Region | null,
  horizon = 0.75,
): RatePoint[] {
  if (!canFollow(track, bpm))
    throw Error(
      "Following requires every tempo segment within ±25% of master BPM",
    );
  const until = time + horizon,
    points: RatePoint[] = [];
  for (let i = 0; i < 8192; i++) {
    const rate = bpm / tempoAt(track, offset)!;
    points.push({ time, offset, rate });
    const end = loop?.end ?? duration;
    const change = track.tempoChanges?.find(
      (p) => p.time > offset + 1e-9 && p.time < end,
    );
    const boundary = change?.time ?? end;
    const next = time + (boundary - offset) / rate;
    if (next > until || boundary <= offset || (!loop && !change)) return points;
    time = next;
    offset = change ? boundary : loop!.start;
  }
  throw Error("Following map exceeds scheduling limits");
}

export function linearFollowPlan(
  track: Track,
  offset: number,
  start: number,
  bpm: number,
  duration: number,
  sampleRate: number,
) {
  const [first, ...changes] = followPlan(
    track,
    offset,
    start,
    bpm,
    duration,
    null,
    Infinity,
  );
  const plan = [first];
  for (const change of changes) {
    // Native playbackRate and the key-lock rate are both k-rate parameters.
    // Integrate the rates from the render blocks where they take effect.
    const time =
      (Math.ceil((change.time * sampleRate) / 128 - 1e-8) * 128) / sampleRate;
    const last = plan[plan.length - 1];
    const offset = last.offset + (time - last.time) * last.rate;
    if (offset >= duration) break;
    if (time === last.time) last.rate = change.rate;
    else plan.push({ time, offset, rate: change.rate });
  }
  return plan;
}
