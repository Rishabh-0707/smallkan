export const coachSampleLimit = 96;
export const coachBpmLimit = 0.6;
export const coachPhaseLimit = 0.15;

interface DriftPoint {
  beat: number;
  gap: number;
}
export interface CoachTimeline {
  openingBeat: number;
  duration: number;
  marker: number;
  bassSwap: number | null;
  points: DriftPoint[];
}

export class CoachCapture {
  readonly points: DriftPoint[] = [];
  bassSwap: number | null = null;
  bpmGap = 0;
  private spacing = 0.5;

  constructor(readonly start: number) {}

  sample({
    beat,
    phaseGap,
    bpmGap,
  }: {
    beat: number;
    phaseGap: number;
    bpmGap: number;
  }) {
    if (beat < this.start) return;
    this.bpmGap = Math.max(this.bpmGap, bpmGap);
    const point = { beat: beat - this.start, gap: phaseGap };
    const last = this.points.at(-1);
    if (
      last &&
      Math.floor(last.beat / this.spacing) ===
        Math.floor(point.beat / this.spacing)
    ) {
      if (point.gap > last.gap) this.points[this.points.length - 1] = point;
      return;
    }
    this.points.push(point);
    if (this.points.length <= coachSampleLimit) return;
    this.spacing *= 2;
    const compacted: DriftPoint[] = [];
    for (let i = 0; i < this.points.length; i += 2) {
      const first = this.points[i],
        next = this.points[i + 1];
      compacted.push(next && next.gap > first.gap ? next : first);
    }
    this.points.splice(0, this.points.length, ...compacted);
  }

  timeline(end: number, marker: number): CoachTimeline {
    return {
      openingBeat: this.start,
      duration: end - this.start,
      marker: marker - this.start,
      bassSwap: this.bassSwap,
      points: this.points,
    };
  }
}

export function readCoachTimeline(value: unknown): CoachTimeline | null {
  if (!value || typeof value !== "object") return null;
  const { openingBeat, duration, marker, bassSwap, points } =
    value as CoachTimeline;
  if (
    !Number.isFinite(openingBeat) ||
    !Number.isFinite(duration) ||
    duration < 0 ||
    !Number.isFinite(marker) ||
    (bassSwap !== null &&
      (!Number.isFinite(bassSwap) || bassSwap < 0 || bassSwap > duration)) ||
    !Array.isArray(points) ||
    !points.length ||
    points.length > coachSampleLimit
  )
    return null;
  const clean: DriftPoint[] = [];
  for (const point of points) {
    if (
      !Number.isFinite(point?.beat) ||
      point.beat < (clean.at(-1)?.beat ?? 0) ||
      point.beat > duration ||
      !Number.isFinite(point.gap) ||
      point.gap < 0 ||
      point.gap > 0.5
    )
      return null;
    clean.push({ beat: point.beat, gap: point.gap });
  }
  return { openingBeat, duration, marker, bassSwap, points: clean };
}

export function peakCoachDrift(points: readonly DriftPoint[]) {
  return points.reduce((peak, point) => (point.gap > peak.gap ? point : peak));
}

export type CoachExcerpt = "drift" | "bass";

export interface CoachReplayAnchor {
  beat: number;
  seconds: number;
}

export interface CoachLoopRange {
  start: number;
  end: number;
}

export function coachLoopExcerpt(
  anchors: readonly CoachReplayAnchor[],
  bufferDuration: number,
  range: CoachLoopRange,
) {
  const start = interpolateReplay(anchors, "beat", range.start);
  const end = interpolateReplay(anchors, "beat", range.end);
  if (start === null || end === null) return null;
  const duration = Math.min(end, bufferDuration) - start;
  return duration >= 0.03 ? { start, duration } : null;
}

export function interpolateReplay(
  anchors: readonly CoachReplayAnchor[],
  axis: keyof CoachReplayAnchor,
  value: number,
) {
  const other = axis === "beat" ? "seconds" : "beat";
  const first = anchors[0];
  if (!first || value < first[axis]) return null;
  const index = anchors.findIndex((anchor) => anchor[axis] >= value);
  if (index < 0) return null;
  const right = anchors[index];
  if (index === 0 || right[axis] === value) return right[other];
  const left = anchors[index - 1];
  return (
    left[other] +
    (right[other] - left[other]) *
      ((value - left[axis]) / (right[axis] - left[axis]))
  );
}

export function coachExcerpt(duration: number, moment: number) {
  // Allow the small duration difference introduced by encoder padding.
  if (!Number.isFinite(moment) || moment < 0 || moment > duration + 0.15)
    return null;
  const start = Math.max(0, moment - 2);
  const end = Math.min(duration, moment + 2);
  return end - start >= 0.25 ? { start, duration: end - start } : null;
}
