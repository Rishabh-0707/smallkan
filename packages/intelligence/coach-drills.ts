import type { MixAttempt } from "./mix-coach";
import {
  coachBpmLimit as bpmLimit,
  coachPhaseLimit as phaseLimit,
  readCoachTimeline,
  type CoachTimeline,
} from "./coach-timeline";

export const coachPath = [
  { id: "beatmatch", title: "Beatmatching by ear", level: "Beginner" },
  { id: "phrase", title: "Phrase timing", level: "Intermediate" },
  { id: "eq", title: "EQ handoffs", level: "Advanced" },
  { id: "final", title: "Final mix challenge", level: "Final challenge" },
] as const;
export type CoachDrill = (typeof coachPath)[number]["id"];
type FinalSkill = Exclude<CoachDrill, "final">;
type FinalSkills = Record<FinalSkill, boolean>;
interface FinalScore {
  completedAt: number | null;
  score: number;
  skills: FinalSkills | null;
}

export const finalHistoryLimit = 20;
const finalSkills = coachPath.filter((drill) => drill.id !== "final");

export interface DrillReport {
  passed: boolean;
  feedback: string[];
  score?: number;
  skills?: FinalSkills;
  timeline?: CoachTimeline;
}
interface DrillRecord {
  attempts: number;
  passes: number;
  latest: DrillReport | null;
  bestScore?: number;
}
export type DrillProgress = Record<FinalSkill, DrillRecord> & {
  final: DrillRecord & { history: FinalScore[] };
};

function validScore(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 3
  );
}

function readSkills(value: unknown, score: number): FinalSkills | null {
  if (!value || typeof value !== "object") return null;
  const { beatmatch, phrase, eq } = value as Partial<FinalSkills>;
  return typeof beatmatch === "boolean" &&
    typeof phrase === "boolean" &&
    typeof eq === "boolean" &&
    Number(beatmatch) + Number(phrase) + Number(eq) === score
    ? { beatmatch, phrase, eq }
    : null;
}

function legacySkills(report: DrillReport, score: number): FinalSkills | null {
  // Older reports stored the outcome in these three fixed feedback prefixes.
  const read = (index: number, skill: string) => {
    const line = report.feedback[index];
    if (line?.startsWith(`${skill} · Passed. `)) return true;
    if (line?.startsWith(`${skill} · Keep practicing. `)) return false;
    return undefined;
  };
  return readSkills(
    {
      beatmatch: read(0, "Beatmatching"),
      phrase: read(1, "Phrase timing"),
      eq: read(2, "EQ handoff"),
    },
    score,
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
    const timeline =
      id === "final" ? readCoachTimeline(report?.timeline) : null;
    const skills = validScore(report?.score)
      ? readSkills(report?.skills, report.score)
      : null;
    const latest: DrillReport | null =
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
                ...(skills && { skills }),
                ...(timeline && { timeline }),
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
  const final = read("final");
  const stored = input.final?.history;
  const history: FinalScore[] = Array.isArray(stored)
    ? stored
        .slice(0, Math.min(final.attempts, finalHistoryLimit))
        .flatMap((entry) => {
          if (!validScore(entry?.score)) return [];
          const completedAt = entry.completedAt;
          return [
            {
              completedAt:
                typeof completedAt === "number" &&
                Number.isSafeInteger(completedAt) &&
                completedAt > 0 &&
                completedAt <= 8.64e15
                  ? completedAt
                  : null,
              score: entry.score,
              skills: readSkills(entry.skills, entry.score),
            },
          ];
        })
    : [];
  const score = final.latest?.score;
  if (!history.length && final.attempts && final.latest && validScore(score)) {
    history.push({
      completedAt: null,
      score,
      skills: final.latest.skills ?? legacySkills(final.latest, score),
    });
  }
  return {
    beatmatch: read("beatmatch"),
    phrase: read("phrase"),
    eq: read("eq"),
    final: { ...final, history },
  };
}

export function recordDrill(
  progress: DrillProgress,
  id: CoachDrill,
  report: DrillReport,
  completedAt = Date.now(),
): DrillProgress {
  const record = progress[id];
  const updated = {
    attempts: Math.min(9999, record.attempts + 1),
    passes: Math.min(9999, record.passes + Number(report.passed)),
    latest: report,
  };
  if (id !== "final") return { ...progress, [id]: updated };
  if (!validScore(report.score)) return progress;
  return {
    ...progress,
    final: {
      ...updated,
      bestScore: Math.max(progress.final.bestScore ?? 0, report.score),
      history: [
        {
          completedAt,
          score: report.score,
          skills: readSkills(report.skills, report.score),
        },
        ...progress.final.history.slice(0, finalHistoryLimit - 1),
      ],
    },
  };
}

export function recommendFinalDrill(history: readonly FinalScore[]) {
  const rated = history.flatMap(({ skills }) => (skills ? [skills] : []));
  let recommendation: {
    drill: (typeof finalSkills)[number];
    misses: number;
    attempts: number;
    latestMiss: number;
  } | null = null;
  for (const drill of finalSkills) {
    const misses = rated.filter((skills) => !skills[drill.id]).length;
    if (misses === 0) continue;
    const latestMiss = rated.findIndex((skills) => !skills[drill.id]);
    if (
      !recommendation ||
      misses > recommendation.misses ||
      (misses === recommendation.misses &&
        latestMiss < recommendation.latestMiss)
    ) {
      recommendation = { drill, misses, attempts: rated.length, latestMiss };
    }
  }
  return recommendation;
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
    skills: { beatmatch: earPassed, phrase: phrase.passed, eq: eq.passed },
    feedback: [
      `Beatmatching · ${earPassed ? "Passed" : "Keep practicing"}. ${
        beatmatch.passed
          ? `Largest sampled gap was ${mix.bpmGap.toFixed(1)} BPM and ${mix.phaseGap.toFixed(2)} beats.${aligned ? "" : mix.bpmGap > bpmLimit ? " Adjust Deck B’s tempo until the kicks stop drifting." : " Line up the kicks before opening the fader."}`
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
