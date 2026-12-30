import { beatAt, timeAtBeat } from "./grid";
import { clamp } from "../music-library/types";
import type { RatePoint } from "./follow";
import type { Track } from "../music-library/types";

export type BlendClock = { rate: number; followBpm: number | null };

export function reviewedTiming(
  outgoing: Track,
  incoming: Track,
  outBeat: number,
  inBeat: number,
  clock: BlendClock,
) {
  const beats = 16;
  const outAt = timeAtBeat(outgoing, outBeat);
  const inAt = timeAtBeat(incoming, inBeat);
  const offsets = [0, beats];
  for (const { track, origin } of [
    { track: outgoing, origin: outBeat },
    { track: incoming, origin: inBeat },
  ]) {
    for (const point of track.tempoChanges ?? []) {
      const offset = beatAt(track, point.time) - origin;
      if (offset > 1e-7 && offset < beats - 1e-7) offsets.push(offset);
    }
  }
  const checkpoints = offsets
    .sort((a, b) => a - b)
    .filter(
      (offset, index) => index === 0 || offset - offsets[index - 1] > 1e-7,
    )
    .map((offset) => ({
      beat: offset,
      outAt: timeAtBeat(outgoing, outBeat + offset),
      inAt: timeAtBeat(incoming, inBeat + offset),
    }));
  let seconds = 0;
  let inRate = 0;
  let minBpm = Infinity;
  let maxBpm = 0;
  for (let i = 1; i < checkpoints.length; i++) {
    const previous = checkpoints[i - 1],
      next = checkpoints[i];
    const advance = next.beat - previous.beat;
    const outDuration = next.outAt - previous.outAt;
    const duration =
      clock.followBpm === null
        ? outDuration / clock.rate
        : (advance * 60) / clock.followBpm;
    const outgoingRate = outDuration / duration;
    const rate = (next.inAt - previous.inAt) / duration;
    const supported = (value: number) =>
      value >= 0.75 - 1e-7 && value <= 1.25 + 1e-7;
    if (!supported(rate) || !supported(outgoingRate)) return null;
    const bpm = (advance * 60) / duration;
    if (i === 1) inRate = clamp(rate, 0.75, 1.25);
    minBpm = Math.min(minBpm, bpm);
    maxBpm = Math.max(maxBpm, bpm);
    seconds += duration;
  }
  return {
    outAt,
    inAt,
    inRate,
    seconds,
    minBpm,
    maxBpm,
    checkpoints,
    clock,
    bars: 4,
  };
}

export type ReviewedBlendTiming = NonNullable<
  ReturnType<typeof reviewedTiming>
>;

/** Resolve each source boundary against the audible reference clock. */
export function alignReviewedRates(
  timing: ReviewedBlendTiming,
  referenceTime: (source: number) => number,
  preroll: number,
  sampleRate: number,
): RatePoint[] {
  const quantum = 128 / sampleRate;
  const checkpoints = timing.checkpoints.map(({ outAt, inAt }) => ({
    time: referenceTime(outAt) - preroll,
    offset: inAt,
  }));
  const start = checkpoints[0],
    end = checkpoints.at(-1)!;
  const points = [start];
  for (const point of checkpoints.slice(1, -1)) {
    const time = Math.ceil(point.time / quantum - 1e-8) * quantum;
    if (
      time - points.at(-1)!.time >= quantum - 1e-8 &&
      end.time - time >= quantum
    ) {
      points.push({ ...point, time });
    }
  }
  points.push(end);
  let offset = start.offset;
  return points.slice(0, -1).map((point, i) => {
    const next = points[i + 1];
    // Fit the source distance to the actual render boundaries. This prevents
    // k-rate rounding at one tempo change from accumulating into later beats.
    const rate = clamp(
      (next.offset - offset) / (next.time - point.time),
      0.75,
      1.25,
    );
    const result = { time: point.time, offset, rate };
    offset += (next.time - point.time) * rate;
    return result;
  });
}

export function timeAtSourceOffset(
  points: readonly RatePoint[],
  offset: number,
) {
  const point = points.findLast((point) => point.offset <= offset) ?? points[0];
  return point.time + (offset - point.offset) / point.rate;
}
