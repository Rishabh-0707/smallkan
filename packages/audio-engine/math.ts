import { clamp } from "../music-library/types";
export function crossGains(x: number) {
  const angle = (clamp(x, 0, 1) * Math.PI) / 2;
  return [Math.cos(angle), Math.sin(angle)];
}
export interface Region {
  start: number;
  end: number;
}
export function position(
  offset: number,
  elapsed: number,
  rate: number,
  duration: number,
  loop: Region | null,
) {
  let at = offset + Math.max(0, elapsed) * rate;
  if (loop && at >= loop.end)
    at = loop.start + ((at - loop.start) % (loop.end - loop.start));
  return clamp(at, 0, duration);
}
export function makeRegion(
  at: number,
  beats: number,
  bpm: number,
  duration: number,
  origin = 0,
): Region | null {
  if (!(bpm > 0 && beats >= 1 && duration > 0)) return null;
  const beat = 60 / bpm,
    start = clamp(
      origin + Math.floor((at - origin) / beat) * beat,
      0,
      Math.max(0, duration - 0.02),
    ),
    end = Math.min(duration, start + beats * beat);
  return end - start >= 0.02 ? { start, end } : null;
}
