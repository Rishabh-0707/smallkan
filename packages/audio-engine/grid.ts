import type { Track } from "../music-library/types";
type Grid = Pick<Track, "bpm" | "firstBeat" | "tempoChanges">;
export function validateTempoChanges(
  changes: Track["tempoChanges"],
  duration: number,
  origin: number,
) {
  if (changes === undefined) return;
  if (!Array.isArray(changes) || changes.length > 64)
    throw Error("Use at most 64 tempo changes");
  let previous = origin;
  for (const point of changes) {
    if (
      !point ||
      !Number.isFinite(point.time) ||
      point.time <= previous ||
      point.time >= duration ||
      !Number.isFinite(point.bpm) ||
      point.bpm < 30 ||
      point.bpm > 300
    )
      throw Error(
        "Tempo changes must be ordered inside the track, after the first beat, with 30–300 BPM",
      );
    previous = point.time;
  }
}
export function tempoAt(grid: Grid, seconds: number): number | null {
  let bpm = grid.bpm;
  for (const point of grid.tempoChanges ?? []) {
    if (point.time > seconds) break;
    bpm = point.bpm;
  }
  return bpm;
}
export function beatAt(grid: Grid, seconds: number): number {
  let time = grid.firstBeat ?? 0,
    bpm = grid.bpm ?? 120,
    beat = 0;
  for (const point of grid.tempoChanges ?? []) {
    if (point.time > seconds) break;
    beat += ((point.time - time) * bpm) / 60;
    time = point.time;
    bpm = point.bpm;
  }
  return beat + ((seconds - time) * bpm) / 60;
}
export function timeAtBeat(grid: Grid, beat: number): number {
  let time = grid.firstBeat ?? 0,
    bpm = grid.bpm ?? 120,
    offset = 0;
  for (const point of grid.tempoChanges ?? []) {
    const next = offset + ((point.time - time) * bpm) / 60;
    if (beat < next) break;
    offset = next;
    time = point.time;
    bpm = point.bpm;
  }
  return time + ((beat - offset) * 60) / bpm;
}
export function gridLoop(
  grid: Grid,
  at: number,
  beats: number,
  duration: number,
) {
  if (!grid.bpm || beats < 1 || duration <= 0) return null;
  const start = Math.max(
    0,
    Math.min(duration - 0.02, timeAtBeat(grid, Math.floor(beatAt(grid, at)))),
  );
  const end = Math.min(duration, timeAtBeat(grid, beatAt(grid, start) + beats));
  return end - start >= 0.02 ? { start, end } : null;
}
