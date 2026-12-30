import { beatAt, timeAtBeat } from "../audio-engine/grid";
import type { Track } from "../music-library/types";
import { meanSquare } from "./entry-windows";
import {
  reviewedTiming,
  type BlendClock,
  type ReviewedBlendTiming,
} from "../audio-engine/reviewed-timing";

export interface BlendSource {
  track: Track;
  duration: number;
  rms: Float32Array;
  phraseBeats: readonly number[];
}

export function blendSearchBounds(
  outgoing: Track,
  incoming: Track,
  position: number,
) {
  const positionBeat = beatAt(outgoing, position);
  // Leave time to hear the full preview and still approve the selected point.
  const firstOut = Math.max(4, Math.ceil((positionBeat + 20) / 4) * 4);
  const firstIn = Math.max(0, Math.ceil(beatAt(incoming, 0) / 4) * 4);
  return { firstOut, lastOut: firstOut + 48, firstIn, lastIn: firstIn + 32 };
}

export function compareBlend(
  outgoing: BlendSource,
  incoming: BlendSource,
  position: number,
  clock: BlendClock,
  adjustScore?: (outBeat: number, inBeat: number) => number,
) {
  if (
    !outgoing.track.bpm ||
    !incoming.track.bpm ||
    outgoing.track.firstBeat === null ||
    incoming.track.firstBeat === null ||
    !outgoing.rms.length ||
    !incoming.rms.length ||
    outgoing.track.id === incoming.track.id
  )
    return null;
  const beats = 16;
  const { firstOut, lastOut, firstIn, lastIn } = blendSearchBounds(
    outgoing.track,
    incoming.track,
    position,
  );
  const outPhrases = new Set(outgoing.phraseBeats);
  const inPhrases = new Set(incoming.phraseBeats);
  const candidates = (source: BlendSource, first: number, last: number) => {
    const results = [];
    for (let beat = first; beat <= last; beat += 4) {
      const at = timeAtBeat(source.track, beat);
      const end = timeAtBeat(source.track, beat + beats);
      if (end + 0.05 > source.duration) break;
      const firstBar = meanSquare(
        source.rms,
        source.duration,
        at,
        timeAtBeat(source.track, beat + 4),
      );
      const overlap = meanSquare(source.rms, source.duration, at, end);
      if (!(Math.min(firstBar, overlap) >= 0.003 ** 2)) continue;
      results.push({ beat, at, firstBar, overlap });
    }
    return results;
  };
  const outs = candidates(outgoing, firstOut, lastOut);
  const ins = candidates(incoming, firstIn, lastIn);
  let best: {
    timing: ReviewedBlendTiming;
    outBeat: number;
    inBeat: number;
    outPhrase: boolean;
    inPhrase: boolean;
    levelDifferenceDb: number;
  } | null = null;
  let bestScore = -Infinity;
  for (const out of outs) {
    const before = meanSquare(
      outgoing.rms,
      outgoing.duration,
      timeAtBeat(outgoing.track, out.beat - 4),
      out.at,
    );
    const room = Math.min(
      2,
      Math.max(0, (10 * Math.log10(before / out.firstBar)) / 3),
    );
    for (const cue of ins) {
      const outPhrase = outPhrases.has(out.beat);
      const inPhrase = inPhrases.has(cue.beat);
      const levelDifferenceDb = 10 * Math.log10(cue.overlap / out.overlap);
      const headroom = Math.min(
        2,
        Math.max(0, (10 * Math.log10(cue.overlap / cue.firstBar)) / 3),
      );
      const score =
        (outPhrase ? 3 : 0) +
        (inPhrase ? 3 : 0) +
        room +
        headroom -
        Math.abs(levelDifferenceDb) / 6 -
        (out.beat - firstOut) * 0.09 -
        (cue.beat - firstIn) * 0.08 +
        (adjustScore?.(out.beat, cue.beat) ?? 0);
      if (score <= bestScore) continue;
      const timing = reviewedTiming(
        outgoing.track,
        incoming.track,
        out.beat,
        cue.beat,
        clock,
      );
      if (!timing) continue;
      bestScore = score;
      best = {
        timing,
        outBeat: out.beat,
        inBeat: cue.beat,
        outPhrase,
        inPhrase,
        levelDifferenceDb,
      };
    }
  }
  if (!best) return null;
  const { timing, ...evidence } = best;
  return { ...timing, ...evidence };
}

export type BlendPlan = NonNullable<ReturnType<typeof compareBlend>>;
