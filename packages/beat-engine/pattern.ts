export const voices = [
  "Kick",
  "Snare",
  "Closed hat",
  "Clap",
  "Open hat",
  "Shaker",
  "Low tom",
  "High tom",
  "Rim",
  "Woodblock",
  "Cowbell",
  "Dhol",
  "Sub bass",
  "Pluck",
  "Chime",
  "Impact",
];
export const padKeys = "1234qwerasdfzxcv";
const rhythms: Record<string, number[][]> = {
  House: [[0, 4, 8, 12], [4, 12], [2, 6, 10, 14], [12]],
  Techno: [[0, 4, 8, 12], [12], [0, 2, 4, 6, 8, 10, 12, 14], [6, 14]],
  EDM: [
    [0, 4, 8, 12],
    [4, 12],
    [2, 6, 10, 14],
    [4, 12],
  ],
  "Hip-hop": [[0, 7, 10], [4, 12], [0, 2, 6, 8, 10, 14], [15]],
  Trap: [[0, 6, 11], [8], [0, 2, 4, 6, 8, 10, 12, 13, 14, 15], [8]],
  "Afro house": [
    [0, 4, 8, 12],
    [6, 14],
    [2, 5, 10, 13],
    [3, 11],
  ],
  "Drum and bass": [
    [0, 10],
    [4, 12],
    [0, 2, 4, 6, 8, 10, 12, 14],
    [7, 15],
  ],
  "Punjabi fusion": [
    [0, 6, 8, 14],
    [4, 12],
    [2, 6, 10, 14],
    [3, 7, 11, 15],
  ],
  "Bollywood dance": [
    [0, 4, 8, 12],
    [4, 10, 12],
    [2, 6, 10, 14],
    [3, 9, 15],
  ],
  "UK garage": [
    [0, 7, 10],
    [4, 12],
    [2, 5, 10, 13],
    [6, 15],
  ],
  Breakbeat: [[0, 6, 10], [4, 12], [0, 3, 6, 8, 11, 14], [], [14], [], [], [], [7, 15]],
  "UK funky": [[0, 5, 8, 11], [], [2, 6, 10, 14], [4, 12], [], [3, 7, 11, 15], [6, 14]],
  "Jersey club": [[0, 4, 8, 11, 14], [4, 12], [2, 6, 10, 14], [8], [], [], [], [], [3, 15]],
  Amapiano: [[0, 8, 14], [], [2, 6, 10, 14], [4, 12], [], [1, 3, 5, 7, 9, 11, 13, 15], [6, 11, 15], [10]],
};
export const genres = Object.keys(rhythms);
export const stepCounts = [16, 32, 64] as const;
export type StepCount = (typeof stepCounts)[number];
export interface Pattern {
  steps?: StepCount;
  swing?: number;
  velocities?: number[][];
  probabilities?: number[][];
  chanceSeed?: number;
  microtiming?: number[];
  genre: string;
  rows: boolean[][];
  volumes: number[];
  muted: boolean[];
  solo: number | null;
}
export function generate(
  genre: string,
  seed?: number,
  steps: StepCount = 16,
): Pattern {
  const shape = rhythms[genre] ?? rhythms.House;
  const rows = Array.from({ length: 16 }, (_, v) =>
    Array.from({ length: 64 }, (_, s) => shape[v]?.includes(s % 16) ?? false),
  );
  if (seed !== undefined) {
    let state = seed >>> 0;
    for (let s = 0; s < 64; s++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      if (state / 2 ** 32 < 0.34) rows[5][s] = true;
      if (state % 9 === 0) rows[2][s] = !rows[2][s];
    }
  }
  return {
    genre,
    steps,
    swing: 0,
    rows,
    volumes: Array(16).fill(0.74),
    muted: Array(16).fill(false),
    solo: null,
    chanceSeed: seed === undefined ? 0 : seed >>> 0,
  };
}
export function validPattern(p: unknown): p is Pattern {
  if (!p || typeof p !== "object") return false;
  const a = p as Pattern;
  return (
    genres.includes(a.genre) &&
    (a.swing === undefined ||
      (Number.isFinite(a.swing) && a.swing >= 0 && a.swing <= 0.5)) &&
    (a.steps === undefined || stepCounts.includes(a.steps)) &&
    Array.isArray(a.rows) &&
    a.rows.length === 16 &&
    stepCounts.includes(a.rows[0]?.length as StepCount) &&
    (a.steps === undefined || a.steps <= a.rows[0].length) &&
    a.rows.every(
      (r) =>
        Array.isArray(r) &&
        r.length === a.rows[0].length &&
        r.every((x) => typeof x === "boolean"),
    ) &&
    [a.velocities, a.probabilities].every(
      (matrix) =>
        matrix === undefined ||
        (Array.isArray(matrix) &&
          matrix.length === 16 &&
          matrix.every(
            (row) =>
              Array.isArray(row) &&
              row.length === a.rows[0].length &&
              row.every(
                (value) => Number.isFinite(value) && value >= 0 && value <= 1,
              ),
          )),
    ) &&
    (a.chanceSeed === undefined ||
      (Number.isInteger(a.chanceSeed) &&
        a.chanceSeed >= 0 &&
        a.chanceSeed <= 0xffffffff)) &&
    (a.microtiming === undefined ||
      (Array.isArray(a.microtiming) &&
        a.microtiming.length === 16 &&
        a.microtiming.every(
          (n) => Number.isFinite(n) && n >= -0.05 && n <= 0.05,
        ))) &&
    Array.isArray(a.volumes) &&
    a.volumes.length === 16 &&
    a.volumes.every((x) => Number.isFinite(x) && x >= 0 && x <= 1) &&
    Array.isArray(a.muted) &&
    a.muted.length === 16 &&
    a.muted.every((x) => typeof x === "boolean") &&
    (a.solo === null ||
      (Number.isInteger(a.solo) && a.solo >= 0 && a.solo < 16))
  );
}

export function patternSteps(pattern: Pattern): StepCount {
  return pattern.steps ?? (pattern.rows[0].length as StepCount);
}
export function normalizePattern(pattern: Pattern): Pattern {
  if (!validPattern(pattern)) throw Error("Invalid beat pattern");
  return {
    ...pattern,
    steps: patternSteps(pattern),
    swing: pattern.swing ?? 0,
    rows: pattern.rows.map((row) =>
      Array.from({ length: 64 }, (_, i) => row[i % row.length]),
    ),
    velocities: Array.from({ length: 16 }, (_, v) =>
      Array.from(
        { length: 64 },
        (_, i) => pattern.velocities?.[v][i % pattern.rows[v].length] ?? 1,
      ),
    ),
    probabilities: Array.from({ length: 16 }, (_, v) =>
      Array.from(
        { length: 64 },
        (_, i) => pattern.probabilities?.[v][i % pattern.rows[v].length] ?? 1,
      ),
    ),
    chanceSeed: pattern.chanceSeed ?? 0,
    microtiming: [...(pattern.microtiming ?? Array(16).fill(0))],
    volumes: [...pattern.volumes],
    muted: [...pattern.muted],
  };
}
export function stepTime(step: number, bpm: number, epoch: number, swing = 0) {
  return epoch + ((step + (Math.abs(step % 2) === 1 ? swing : 0)) * 15) / bpm;
}
export function nextStepAt(
  time: number,
  bpm: number,
  epoch: number,
  swing = 0,
) {
  let step = Math.floor(((time - epoch) * bpm) / 15);
  while (stepTime(step, bpm, epoch, swing) < time - 0.0001) step++;
  return step;
}
export function soundingStepAt(
  time: number,
  bpm: number,
  epoch: number,
  swing = 0,
) {
  const step = Math.floor(((time - epoch) * bpm) / 15);
  return stepTime(step, bpm, epoch, swing) > time ? step - 1 : step;
}

/** Stable per absolute musical step, so cancelling/replanning never rerolls a due note. */
export function stepLevel(
  pattern: Pattern,
  voice: number,
  absoluteStep: number,
): number {
  const step =
    ((absoluteStep % patternSteps(pattern)) + patternSteps(pattern)) %
    patternSteps(pattern);
  if (
    !pattern.rows[voice]?.[step] ||
    pattern.muted[voice] ||
    (pattern.solo !== null && pattern.solo !== voice)
  )
    return 0;
  const probability = pattern.probabilities?.[voice]?.[step] ?? 1;
  let hash =
    (Math.trunc(absoluteStep) ^
      Math.imul(voice + 1, 0x9e3779b1) ^
      (pattern.chanceSeed ?? 0)) >>>
    0;
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35) >>> 0;
  hash = (hash ^ (hash >>> 16)) >>> 0;
  if (hash / 4294967296 >= probability) return 0;
  return (
    (pattern.volumes[voice] ?? 0) * (pattern.velocities?.[voice]?.[step] ?? 1)
  );
}

export function quantizedStep(
  time: number,
  bpm: number,
  epoch: number,
  swing = 0,
) {
  const next = nextStepAt(time, bpm, epoch, swing),
    previous = next - 1;
  return time - stepTime(previous, bpm, epoch, swing) <
    stepTime(next, bpm, epoch, swing) - time
    ? previous
    : next;
}
