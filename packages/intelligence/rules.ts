import type { Track } from "../music-library/types";
const notes: Record<string, number> = {
  C: 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  F: 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
};
export function harmonic(a: string, b: string) {
  const [na, ma] = a.split(" "),
    [nb, mb] = b.split(" ");
  if (!Object.hasOwn(notes, na) || !Object.hasOwn(notes, nb) ||
      !["major", "minor"].includes(ma) || !["major", "minor"].includes(mb)) return null;
  const delta =
    (notes[na] +
      (ma === "minor" ? 3 : 0) -
      (notes[nb] + (mb === "minor" ? 3 : 0)) +
      12) %
    12;
  return delta === 0 ? 1 : delta === 5 || delta === 7 ? 0.83 : 0.35;
}
export function rank(
  from: Track,
  library: Track[],
  weights = { tempo: 0.6, key: 0.4 },
) {
  return library
    .filter((t) => t.id !== from.id)
    .flatMap((track) => {
      let value = 0,
        weight = 0;
      const reasons: string[] = [];
      if (from.bpm && track.bpm) {
        const delta = Math.abs(from.bpm - track.bpm);
        value += weights.tempo * Math.max(0, 1 - delta / (0.18 * from.bpm));
        weight += weights.tempo;
        reasons.push(
          delta === 0 ? "Same tempo" : Number(delta.toFixed(1)) + " BPM apart",
        );
      }
      if (from.key && track.key) {
        const score = harmonic(from.key, track.key);
        if (score !== null) {
          weight += weights.key;
          value += score * weights.key;
          reasons.push(
            score === 1
              ? "Shared tonal family"
              : score > 0.8
                ? "Neighbouring keys"
                : "Different tonal families",
          );
        }
      }
      return weight > 0 ? [{ track, score: value / weight, reasons }] : [];
    })
    .sort(
      (a, b) => b.score - a.score || a.track.title.localeCompare(b.track.title),
    );
}
export function transition(from: Track, to: Track, rate: number) {
  if (
    !from.bpm ||
    !to.bpm ||
    from.tempoChanges?.length ||
    to.tempoChanges?.length
  )
    return null;
  const bpm = from.bpm * rate,
    ratio = bpm / to.bpm;
  if (ratio < 0.75 || ratio > 1.25) return null;
  return {
    type: "CROSSFADE" as const,
    from: from.id,
    to: to.id,
    bpm,
    seconds: (16 * 60) / bpm,
    bars: 4,
    rate: ratio,
  };
}
