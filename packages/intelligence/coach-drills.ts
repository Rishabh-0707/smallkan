import type { MixAttempt } from "./mix-coach";

export const coachPath = [
  { id: "beatmatch", title: "Beatmatching by ear", level: "Beginner" },
  { id: "phrase", title: "Phrase timing", level: "Intermediate" },
  { id: "eq", title: "EQ handoffs", level: "Advanced" },
  { id: "final", title: "Final mix challenge", level: "Final challenge" },
] as const;
export type CoachDrill = (typeof coachPath)[number]["id"];

const bpmLimit = 0.6;
const phaseLimit = 0.15;

export interface DrillReport {
  passed: boolean;
  feedback: string[];
  score?: number;
}
interface DrillRecord {
  attempts: number;
  passes: number;
  latest: DrillReport | null;
  bestScore?: number;
}
export type DrillProgress = Record<CoachDrill, DrillRecord>;

function validScore(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 3
  );
}

export function readDrillProgress(value: unknown): DrillProgress {
  const input =
    value && typeof value === "object" ? (value as Partial<DrillProgress>) : {};
  const count = (entry: unknown) =>
    typeof entry === "number" && Number.isSafeInteger(entry)
      ? Math.max(0, Math.min(entry, 9999))
      : 0;
  const read = (id: CoachDrill): DrillRecord => {
    const record = input[id];
    const attempts = count(record?.attempts);
    const report = record?.latest;
    const latest =
      report &&
      typeof report.passed === "boolean" &&
      Array.isArray(report.feedback) &&
      report.feedback.length <= 4 &&
      report.feedback.every(
        (line) => typeof line === "string" && line.length <= 220,
      )
        ? id !== "final"
          ? { passed: report.passed, feedback: report.feedback }
          : validScore(report.score)
            ? {
                passed: report.score === 3,
                score: report.score,
                feedback: report.feedback,
              }
            : null
        : null;
    return {
      attempts,
      passes: Math.min(attempts, count(record?.passes)),
      latest,
      ...(id === "final" &&
        attempts > 0 && {
          bestScore: Math.max(
            validScore(record?.bestScore) ? record.bestScore : 0,
            latest?.score ?? 0,
          ),
        }),
    };
  };
  return {
    beatmatch: read("beatmatch"),
    phrase: read("phrase"),
    eq: read("eq"),
    final: read("final"),
  };
}

export function recordDrill(
  progress: DrillProgress,
  id: CoachDrill,
  report: DrillReport,
): DrillProgress {
  const record = progress[id];
  return {
    ...progress,
    [id]: {
      attempts: Math.min(9999, record.attempts + 1),
      passes: Math.min(9999, record.passes + Number(report.passed)),
      latest: report,
      ...(id === "final" &&
        validScore(report.score) && {
          bestScore: Math.max(record.bestScore ?? 0, report.score),
        }),
    },
  };
}

export interface MatchSample {
  beat: number;
  bpmGap: number;
  phaseGap: number;
}
export interface EarRun {
  id: "beatmatch";
  start: MatchSample | null;
  manualTempo: boolean;
  manualCue: boolean;
  assisted: boolean;
}
export interface PhraseTarget {
  beat: number;
  estimated: boolean;
}
export interface EqRun {
  outBase: number;
  inBase: number;
  incomingTrim: boolean;
  bassSwap: boolean;
}
interface FinalRun {
  id: "final";
  ear: EarRun;
  beatmatch: DrillReport | null;
  handoff: { target: PhraseTarget; evidence: EqRun } | null;
}
export type DrillRun =
  | EarRun
  | { id: "phrase"; target: PhraseTarget | null }
  | { id: "eq"; evidence: EqRun | null }
  | FinalRun;

function startEar(): EarRun {
  return {
    id: "beatmatch",
    start: null,
    manualTempo: false,
    manualCue: false,
    assisted: false,
  };
}

export function startDrill(id: CoachDrill): DrillRun {
  if (id === "beatmatch") return startEar();
  if (id === "phrase") return { id, target: null };
  if (id === "final")
    return { id, ear: startEar(), beatmatch: null, handoff: null };
  return { id, evidence: null };
}

export function reviewBeatmatch(
  run: EarRun,
  end: MatchSample,
): DrillReport | null {
  if (!run.start || end.beat - run.start.beat < 4) return null;
  const bpm = Math.max(run.start.bpmGap, end.bpmGap);
  const phase = Math.max(run.start.phaseGap, end.phaseGap);
  const manual = run.manualTempo && run.manualCue && !run.assisted;
  return {
    passed: manual && bpm <= bpmLimit && phase <= phaseLimit,
    feedback: [
      `Largest gap at the two checks: ${bpm.toFixed(1)} BPM and ${phase.toFixed(2)} beats.`,
      run.assisted
        ? "Sync or Follow master was used. Retry with Deck B’s tempo and cue controls."
        : !manual
          ? "Adjust Deck B’s tempo by hand and cue it on the beat."
          : bpm > bpmLimit
            ? "Match the pace first. Listen for the kicks moving farther apart."
            : phase > phaseLimit
              ? "The tempos are close. Adjust where Deck B starts so the kicks land together."
              : "The kicks stayed close through a four-beat check.",
    ],
  };
}

export function choosePhraseTarget(
  currentBeat: number,
  endBeat: number,
  markers: readonly number[],
) {
  const earliest = currentBeat + 6;
  const latest = Math.min(currentBeat + 32, endBeat - 4);
  const marker = markers.find((beat) => beat >= earliest && beat <= latest);
  if (marker !== undefined) return { beat: marker, estimated: true };
  const grid = Math.ceil(earliest / 16) * 16;
  return grid <= latest ? { beat: grid, estimated: false } : null;
}

export function reviewPhrase(
  target: PhraseTarget,
  start: number,
  end: number,
): DrillReport {
  const offset = start - target.beat;
  const beats = Math.max(0, end - start);
  return {
    passed: Math.abs(offset) <= 1 && beats >= 4,
    feedback: [
      `You opened the fader ${Math.abs(offset).toFixed(1)} beats ${offset < 0 ? "before" : "after"} the ${target.estimated ? "estimated phrase" : "practice grid"} marker.`,
      `You blended for ${beats.toFixed(1)} beats. Aim to start within one beat of the marker and leave at least one bar for the fade.`,
    ],
  };
}

export function observeEq(
  run: EqRun,
  cross: number,
  outLow: number,
  inLow: number,
): EqRun {
  const incomingTrim =
    run.incomingTrim ||
    (cross >= 0.25 && cross <= 0.6 && inLow <= run.inBase - 4);
  const bassSwap =
    run.bassSwap ||
    (incomingTrim &&
      cross >= 0.5 &&
      cross < 0.9 &&
      outLow <= run.outBase - 4 &&
      Math.abs(inLow - run.inBase) <= 1);
  return { ...run, incomingTrim, bassSwap };
}

export function reviewEq(
  run: EqRun,
  inLow: number,
  beats: number,
): DrillReport {
  const restored = Math.abs(inLow - run.inBase) <= 1;
  return {
    passed: run.incomingTrim && run.bassSwap && restored && beats >= 4,
    feedback: [
      run.incomingTrim
        ? "You made space by cutting the incoming lows during the overlap."
        : "Cut Deck B’s lows by at least 4 dB before halfway through the fade.",
      run.bassSwap
        ? "You lowered Deck A’s bass and brought Deck B’s bass back while both decks were audible."
        : "In the second half, lower Deck A by at least 4 dB and restore Deck B’s lows before finishing.",
      restored
        ? `Deck B’s lows were back near their starting level. Fade length: ${beats.toFixed(1)} beats.`
        : "Bring Deck B’s lows back near their starting level before completing the fade.",
    ],
  };
}

export function reviewFinal(
  beatmatch: DrillReport,
  target: PhraseTarget,
  evidence: EqRun,
  mix: MixAttempt,
  inLow: number,
): DrillReport {
  const aligned = mix.bpmGap <= bpmLimit && mix.phaseGap <= phaseLimit;
  const earPassed = beatmatch.passed && aligned;
  const phrase = reviewPhrase(target, mix.startBeat, mix.lastBeat);
  const eq = reviewEq(evidence, inLow, mix.lastBeat - mix.startBeat);
  const score = Number(earPassed) + Number(phrase.passed) + Number(eq.passed);
  return {
    passed: score === 3,
    score,
    feedback: [
      `Beatmatching · ${earPassed ? "Passed" : "Keep practicing"}. ${
        beatmatch.passed
          ? `Largest sampled gap during the fade was ${mix.bpmGap.toFixed(1)} BPM and ${mix.phaseGap.toFixed(2)} beats.${aligned ? "" : " Line up the kicks before opening the fader."}`
          : beatmatch.feedback[1]
      }`,
      `Phrase timing · ${phrase.passed ? "Passed" : "Keep practicing"}. ${phrase.feedback[0]} The fade took ${(mix.lastBeat - mix.startBeat).toFixed(1)} beats. Aim to start within one beat and fade for at least four.`,
      `EQ handoff · ${eq.passed ? "Passed" : "Keep practicing"}. ${
        !evidence.incomingTrim
          ? eq.feedback[0]
          : !evidence.bassSwap
            ? eq.feedback[1]
            : !eq.passed && mix.lastBeat - mix.startBeat < 4
              ? "Give the bass handoff at least four beats."
              : eq.passed
                ? eq.feedback[1]
                : eq.feedback[2]
      }`,
    ],
  };
}
