import { beatAt, timeAtBeat } from "../audio-engine/grid";
import type { Track } from "../music-library/types";
import type { MixGoal } from "./live-guide";

const beatsPerBar = 4;
const lookAheadBeats = 32;
const minimumRms = 0.003;
const meaningfulChangeDb = 3;

export interface EntryWindow {
  beat: number;
  at: number;
  phrase: boolean;
  levelChangeDb: number;
  quieter: boolean;
}

// The waveform already holds sampled RMS bins spanning the decoded source.
// Weight partial bins and average power so short slices do not bias the result.
export function meanSquare(
  rms: Float32Array,
  duration: number,
  start: number,
  end: number,
) {
  const first = (Math.max(0, start) / duration) * rms.length;
  const last = (Math.min(duration, end) / duration) * rms.length;
  let power = 0;
  for (let bin = Math.floor(first); bin < last && bin < rms.length; bin++) {
    const width = Math.min(last, bin + 1) - Math.max(first, bin);
    power += rms[bin] ** 2 * width;
  }
  return power / (last - first);
}

export function suggestEntryWindows(
  track: Track,
  duration: number,
  rms: Float32Array,
  phraseBeats: readonly number[],
  position: number,
  goal: MixGoal,
) {
  let nextTrack: EntryWindow | null = null;
  let beatLayer: EntryWindow | null = null;
  let nextScore = -Infinity;
  let layerScore = -Infinity;
  const playheadBeat = beatAt(track, position);
  if (!track.bpm || track.firstBeat === null || !rms.length || duration <= 0)
    return { playheadBeat, nextTrack, beatLayer };

  const barAt = (beat: number) => timeAtBeat(track, beat);
  const first = Math.max(
    beatsPerBar,
    Math.ceil((playheadBeat + 0.5) / beatsPerBar) * beatsPerBar,
  );
  const phrases = new Set(phraseBeats);
  for (
    let beat = first;
    beat <= playheadBeat + lookAheadBeats;
    beat += beatsPerBar
  ) {
    const at = barAt(beat);
    const end = barAt(beat + beatsPerBar);
    if (end > duration) break;
    const before = meanSquare(rms, duration, barAt(beat - beatsPerBar), at);
    const after = meanSquare(rms, duration, at, end);
    if (!(Math.min(before, after) >= minimumRms ** 2)) continue;

    const nearby = meanSquare(
      rms,
      duration,
      barAt(beat - 12),
      barAt(beat + 16),
    );
    const levelChangeDb = 10 * Math.log10(after / before);
    const roomDb = 10 * Math.log10(nearby / after);
    const falls = levelChangeDb <= -meaningfulChangeDb;
    const rises = levelChangeDb >= meaningfulChangeDb;
    const quieter = roomDb >= meaningfulChangeDb;
    const phrase = phrases.has(beat);
    const window = { beat, at, phrase, levelChangeDb, quieter };
    const wait = (beat - playheadBeat) * 0.08;
    const structure = phrase ? 4 : 0;
    const change = Math.min(3, Math.abs(levelChangeDb) / meaningfulChangeDb);
    const direction = goal === "build" ? rises : goal === "reset" && falls;
    const trackScore =
      structure + change + (quieter ? 1 : 0) + (direction ? 1 : 0) - wait;
    if ((phrase || falls || rises) && trackScore > nextScore) {
      nextScore = trackScore;
      nextTrack = window;
    }

    const beatScore =
      structure * 0.5 +
      Math.min(4, roomDb / meaningfulChangeDb) +
      (falls ? 1 : 0) -
      wait;
    if ((phrase || quieter || falls) && beatScore > layerScore) {
      layerScore = beatScore;
      beatLayer = window;
    }
  }
  return { playheadBeat, nextTrack, beatLayer };
}
