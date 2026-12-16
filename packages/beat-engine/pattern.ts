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
};
export const genres = Object.keys(rhythms);
export interface Pattern {
  genre: string;
  rows: boolean[][];
  volumes: number[];
  muted: boolean[];
  solo: number | null;
}
export function generate(genre: string, seed?: number): Pattern {
  const shape = rhythms[genre] ?? rhythms.House;
  const rows = Array.from({ length: 16 }, (_, v) =>
    Array.from({ length: 16 }, (_, s) => shape[v]?.includes(s) ?? false),
  );
  if (seed !== undefined) {
    let state = seed >>> 0;
    for (let s = 0; s < 16; s++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      if (state / 2 ** 32 < 0.34) rows[5][s] = true;
      if (state % 9 === 0) rows[2][s] = !rows[2][s];
    }
  }
  return {
    genre,
    rows,
    volumes: Array(16).fill(0.74),
    muted: Array(16).fill(false),
    solo: null,
  };
}
export function validPattern(p: unknown): p is Pattern {
  if (!p || typeof p !== "object") return false;
  const a = p as Pattern;
  return (
    genres.includes(a.genre) &&
    Array.isArray(a.rows) &&
    a.rows.length === 16 &&
    a.rows.every(
      (r) =>
        Array.isArray(r) &&
        r.length === 16 &&
        r.every((x) => typeof x === "boolean"),
    ) &&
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
