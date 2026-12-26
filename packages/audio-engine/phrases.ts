import { beatAt, timeAtBeat } from "./grid";
import type { Track } from "../music-library/types";

const beatsPerBar = 4;
const barsPerWindow = 48;
const probesPerBeat = 97;

/** Estimate structural changes on bar boundaries using two bars on each side. */
export function detectPhraseBoundaries(
  track: Track,
  buffer: Pick<
    AudioBuffer,
    "duration" | "sampleRate" | "length" | "numberOfChannels" | "getChannelData"
  >,
) {
  if (!track.bpm || track.firstBeat === null || buffer.length < 2) return [];
  const bars = Math.floor(beatAt(track, buffer.duration) / beatsPerBar);
  if (bars < 4) return [];
  const channels = Array.from(
    { length: Math.min(2, buffer.numberOfChannels) },
    (_, channel) => buffer.getChannelData(channel),
  );
  const candidates: { beat: number; score: number }[] = [];
  // Long tracks are sampled at the intro and outro, where the queue cues them.
  const windows =
    bars <= 2 * barsPerWindow
      ? [[0, bars]]
      : [
          [0, barsPerWindow],
          [bars - barsPerWindow, bars],
        ];
  for (const [start, end] of windows) {
    const features = [];
    for (let bar = start; bar < end; bar++) {
      const levels = [],
        textures = [];
      for (
        let beat = bar * beatsPerBar;
        beat < (bar + 1) * beatsPerBar;
        beat++
      ) {
        const begin = timeAtBeat(track, beat) * buffer.sampleRate;
        const finish = timeAtBeat(track, beat + 1) * buffer.sampleRate;
        let power = 0,
          change = 0;
        for (let probe = 0; probe < probesPerBeat; probe++) {
          const i = Math.min(
            buffer.length - 2,
            Math.max(
              0,
              Math.floor(
                begin + ((probe + 0.5) * (finish - begin)) / probesPerBeat,
              ),
            ),
          );
          for (const pcm of channels) {
            power += pcm[i] ** 2;
            change += (pcm[i + 1] - pcm[i]) ** 2;
          }
        }
        levels.push(
          0.5 * Math.log(power / (probesPerBeat * channels.length) + 1e-8),
        );
        textures.push(0.5 * Math.log((change + 1e-8) / (power + 1e-8)));
      }
      // A strong downbeat alone should not shift the whole bar summary.
      levels.sort((a, b) => a - b);
      textures.sort((a, b) => a - b);
      features.push({
        level: (levels[1] + levels[2]) / 2,
        texture: (textures[1] + textures[2]) / 2,
      });
    }
    for (let i = 2; i + 1 < features.length; i++) {
      const [a, b, c, d] = features.slice(i - 2, i + 2);
      // Reject silence, gradual changes and single-bar accents. Texture is
      // a normalized first difference, independent of overall gain.
      if (Math.min(a.level, b.level, c.level, d.level) < Math.log(0.006))
        continue;
      const contrast = (key: "level" | "texture") => {
        const jump = Math.abs((a[key] + b[key] - c[key] - d[key]) / 2);
        return (
          jump -
          1.5 * Math.max(Math.abs(a[key] - b[key]), Math.abs(c[key] - d[key]))
        );
      };
      const score = Math.max(
        contrast("level") / 0.35,
        contrast("texture") / 0.45,
      );
      if (!Number.isFinite(score) || score < 1) continue;
      const beat = (start + i) * beatsPerBar;
      const previous = candidates.at(-1);
      if (!previous || beat - previous.beat >= 16)
        candidates.push({ beat, score });
      else if (score > previous.score)
        candidates[candidates.length - 1] = { beat, score };
    }
  }
  return candidates.map(({ beat }) => beat);
}
