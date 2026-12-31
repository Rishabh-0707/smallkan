export const coachPath = [
  { id: "beatmatch", title: "Beatmatching by ear", level: "Beginner" },
  { id: "phrase", title: "Phrase timing", level: "Intermediate" },
  { id: "eq", title: "EQ handoffs", level: "Advanced" },
] as const;
export type CoachDrill = (typeof coachPath)[number]["id"];

export interface DrillReport {
  passed: boolean;
  feedback: string[];
}
interface DrillRecord {
  attempts: number;
  passes: number;
  latest: DrillReport | null;
}
export type DrillProgress = Record<CoachDrill, DrillRecord>;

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
        ? report
        : null;
    return {
      attempts,
      passes: Math.min(attempts, count(record?.passes)),
      latest,
    };
  };
  return {
    beatmatch: read("beatmatch"),
    phrase: read("phrase"),
    eq: read("eq"),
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
export type DrillRun =
  | EarRun
  | { id: "phrase"; target: PhraseTarget | null }
  | { id: "eq"; evidence: EqRun | null };

export function startDrill(id: CoachDrill): DrillRun {
  if (id === "beatmatch")
    return {
      id,
      start: null,
      manualTempo: false,
      manualCue: false,
      assisted: false,
    };
  if (id === "phrase") return { id, target: null };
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
    passed: manual && bpm <= 0.6 && phase <= 0.15,
    feedback: [
      `Largest gap at the two checks: ${bpm.toFixed(1)} BPM and ${phase.toFixed(2)} beats.`,
      run.assisted
        ? "Sync or Follow master was used. Retry with Deck B’s tempo and cue controls."
        : !manual
          ? "Adjust Deck B’s tempo by hand and cue it on the beat."
          : bpm > 0.6
            ? "Match the pace first. Listen for the kicks moving farther apart."
            : phase > 0.15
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
