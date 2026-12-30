import { generate, genres } from "../beat-engine/pattern";
import type { Track } from "../music-library/types";
import { harmonic } from "./rules";

export const mixGoals = {
  hold: "Hold the groove",
  build: "Build momentum",
  reset: "Give the room space",
} as const;
export type MixGoal = keyof typeof mixGoals;

const paceChange: Record<MixGoal, number> = {
  hold: 0,
  build: 0.06,
  reset: -0.06,
};

export function recommendTracks(
  reference: Track,
  liveBpm: number | null,
  library: readonly Track[],
  goal: MixGoal,
  recent: ReadonlySet<string>,
) {
  return library
    .filter((track) => track.id !== reference.id)
    .flatMap((track) => {
      const pace = liveBpm && track.bpm ? track.bpm / liveBpm - 1 : null;
      const key =
        reference.key && track.key ? harmonic(reference.key, track.key) : null;
      if (pace === null && key === null) return [];
      const rate = liveBpm && track.bpm ? liveBpm / track.bpm : null;
      const inRange = rate !== null && rate >= 0.75 && rate <= 1.25;
      const playedRecently = recent.has(track.id);
      const tempoScore =
        pace === null
          ? 0.25
          : Math.max(0, 1 - Math.abs(pace - paceChange[goal]) / 0.18);
      const score =
        0.7 * tempoScore +
        0.3 * (key ?? 0.45) -
        (rate !== null && !inRange ? 0.5 : 0) -
        (playedRecently ? 0.14 : 0);
      return [{ track, score, key, rate, inRange, playedRecently }];
    })
    .sort(
      (a, b) => b.score - a.score || a.track.title.localeCompare(b.track.title),
    );
}

function suggestedPreset(genre: string) {
  const tag = genre.trim().toLowerCase();
  return (
    genres.find((name) => name.toLowerCase() === tag) ??
    genres.find((name) => tag.endsWith(" " + name.toLowerCase())) ??
    "House"
  );
}

export function recommendBeat(genre: string, goal: MixGoal) {
  const pattern = generate(suggestedPreset(genre));
  const description = {
    hold: "Keep the groove moving with hats and light percussion over the deck.",
    build: "Add claps and a busier hat part as you approach the next change.",
    reset: "Leave room for the track with a sparse hat pulse.",
  }[goal];
  pattern.rows = pattern.rows.map((row, voice) =>
    row.map((hit, step) => {
      if (goal === "reset") return voice === 2 && step % 8 === 2;
      if (goal === "build" && voice === 2) return hit || step % 4 === 3;
      if (goal === "build" && voice === 3) return hit || step % 8 === 4;
      return hit && [2, 4, 5, 6, 7, 8].includes(voice);
    }),
  );
  pattern.volumes = pattern.volumes.map((volume) => volume * 0.5);
  return { pattern, description };
}
