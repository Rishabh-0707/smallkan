import { beatAt, tempoAt } from "../audio-engine/grid";
import type { Track } from "../music-library/types";
import type { CoachDrill } from "./coach-drills";

export type CoachMode = "guided" | "ear" | CoachDrill;

interface PlayingDeck {
  track: Track;
  position: number;
  rate: number;
}

export function measureMix(reference: PlayingDeck, incoming: PlayingDeck) {
  const outTempo = tempoAt(reference.track, reference.position);
  const inTempo = tempoAt(incoming.track, incoming.position);
  if (
    !outTempo ||
    !inTempo ||
    reference.track.firstBeat === null ||
    incoming.track.firstBeat === null
  )
    return null;
  const beat = beatAt(reference.track, reference.position);
  const difference = beat - beatAt(incoming.track, incoming.position);
  return {
    beat,
    bpmGap: Math.abs(outTempo * reference.rate - inTempo * incoming.rate),
    phaseGap: Math.abs(difference - Math.round(difference)),
  };
}

export interface MixAttempt {
  startBeat: number;
  lastBeat: number;
  bpmGap: number;
  phaseGap: number;
  phrase: boolean | null;
  bassCut: boolean;
}

export function readMixPractice(
  previous: MixAttempt | null,
  sample: {
    beat: number;
    bpmGap: number;
    phaseGap: number;
    phrase: boolean | null;
    bassCut: boolean;
    previousCross: number;
    cross: number;
  },
) {
  const attempt =
    sample.cross <= 0.1
      ? null
      : (previous ??
        (sample.previousCross <= 0.1
          ? {
              startBeat: sample.beat,
              lastBeat: sample.beat,
              bpmGap: sample.bpmGap,
              phaseGap: sample.phaseGap,
              phrase: sample.phrase,
              bassCut: false,
            }
          : null));
  if (!attempt || sample.beat + 0.02 < attempt.lastBeat)
    return { attempt: null, result: null };
  const updated = {
    ...attempt,
    lastBeat: sample.beat,
    bpmGap: Math.max(attempt.bpmGap, sample.bpmGap),
    phaseGap: Math.max(attempt.phaseGap, sample.phaseGap),
    bassCut:
      attempt.bassCut ||
      (sample.cross >= 0.25 && sample.cross <= 0.75 && sample.bassCut),
  };
  if (sample.cross < 0.9) return { attempt: updated, result: null };
  return { attempt: null, result: updated };
}
