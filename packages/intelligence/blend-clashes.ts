import { timeAtBeat } from "../audio-engine/grid";
import { crossGains } from "../audio-engine/math";
import {
  blendSearchBounds,
  compareBlend,
  type BlendPlan,
  type BlendSource,
} from "./blend-plan";

type PCMBuffer = Pick<
  AudioBuffer,
  "sampleRate" | "length" | "numberOfChannels" | "getChannelData"
>;
type DecodedSource = BlendSource & { buffer: PCMBuffer };
type BandEvidence = { bass: number; vocals: number };
interface PairRisk {
  vocalBars: number[];
  bassBars: number[];
}

function bandpass(sampleRate: number, hz: number, q: number) {
  const angle = (2 * Math.PI * hz) / sampleRate;
  const alpha = Math.sin(angle) / (2 * q);
  const gain = alpha / (1 + alpha);
  const a1 = (2 * Math.cos(angle)) / (1 + alpha);
  const a2 = (1 - alpha) / (1 + alpha);
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  return (sample: number) => {
    const value = gain * (sample - x2) + a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = sample;
    y2 = y1;
    y1 = value;
    return value;
  };
}

function sourceBands(
  buffer: PCMBuffer,
  start: number,
  end: number,
): BandEvidence {
  const { sampleRate } = buffer;
  const step = Math.max(1, Math.floor(sampleRate / 8000));
  const rate = sampleRate / step;
  const frame = Math.round(rate * 0.04);
  const left = buffer.getChannelData(0);
  const right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left;
  const low = bandpass(rate, 85, 0.65),
    sideLow = bandpass(rate, 85, 0.65);
  const voice = bandpass(rate, 900, 0.45),
    sideVoice = bandpass(rate, 900, 0.45);
  const first = Math.max(0, Math.floor(start * sampleRate));
  const last = Math.min(buffer.length, Math.floor(end * sampleRate));
  let power = 0,
    bass = 0,
    center = 0,
    sides = 0,
    count = 0,
    framePower = 0;
  const envelope: number[] = [];
  for (let i = first; i + step <= last; i += step) {
    let mid = 0,
      side = 0;
    for (let j = i; j < i + step; j++) {
      mid += left[j] + right[j];
      side += left[j] - right[j];
    }
    mid /= 2 * step;
    side /= 2 * step;
    power += mid ** 2 + side ** 2;
    bass += low(mid) ** 2 + sideLow(side) ** 2;
    const voicePower = voice(mid) ** 2;
    center += voicePower;
    sides += sideVoice(side) ** 2;
    framePower += voicePower;
    if (++count % frame === 0) {
      envelope.push(framePower / frame);
      framePower = 0;
    }
  }
  if (!count) return { bass: 0, vocals: 0 };
  envelope.sort((a, b) => a - b);
  const quantile = (p: number) =>
    envelope[Math.floor((envelope.length - 1) * p)] ?? 0;
  // A changing, sustained center band can be vocal-like. This feature also
  // responds to some leads and misses vocals buried in a wide or dense mix.
  const vocalLike =
    envelope.length >= 5 &&
    center >= sides * 3 &&
    center >= power * 0.12 &&
    quantile(0.5) > 0.004 ** 2 &&
    quantile(0.8) > Math.max(quantile(0.2) * 2, 0.00005);
  return {
    bass: bass >= power * 0.17 && bass / count > 0.004 ** 2 ? bass / count : 0,
    vocals: vocalLike ? center / count : 0,
  };
}

export async function analyseBlendClashes(
  outgoing: DecodedSource,
  incoming: DecodedSource,
  plan: BlendPlan,
  position: number,
  incomingCross: number,
  signal: AbortSignal,
) {
  const outBands = new Map<number, BandEvidence>();
  const inBands = new Map<number, BandEvidence>();
  const measure = async (
    source: DecodedSource,
    cache: Map<number, BandEvidence>,
    first: number,
    end: number,
  ) => {
    for (let beat = first; beat < end; beat += 2) {
      signal.throwIfAborted();
      if (cache.has(beat)) continue;
      const start = timeAtBeat(source.track, beat);
      const finish = timeAtBeat(source.track, beat + 2);
      if (finish > source.duration) break;
      cache.set(beat, sourceBands(source.buffer, start, finish));
      // Yield between short windows so the deck controls and look-ahead
      // scheduler can run while the review is open.
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  };
  const weights = Array.from({ length: 8 }, (_, i) =>
    crossGains(incomingCross + ((1 - incomingCross) * (i + 0.5)) / 8),
  );
  const risks = (outBeat: number, inBeat: number): PairRisk => {
    const vocalBars = new Set<number>(),
      bassBars = new Set<number>();
    weights.forEach(([outGain, inGain], index) => {
      const a = outBands.get(outBeat + index * 2),
        b = inBands.get(inBeat + index * 2);
      if (!a || !b) return;
      const clash = (left: number, right: number) => {
        const outPower = left * outGain ** 2,
          inPower = right * inGain ** 2;
        return (
          Math.min(outPower, inPower) >= 0.003 ** 2 &&
          Math.min(outPower, inPower) >= 0.1 * Math.max(outPower, inPower)
        );
      };
      const bar = Math.floor(index / 2) + 1;
      if (clash(a.vocals, b.vocals)) vocalBars.add(bar);
      if (clash(a.bass, b.bass)) bassBars.add(bar);
    });
    return { vocalBars: [...vocalBars], bassBars: [...bassBars] };
  };
  await measure(outgoing, outBands, plan.outBeat, plan.outBeat + 16);
  await measure(incoming, inBands, plan.inBeat, plan.inBeat + 16);
  const primary = risks(plan.outBeat, plan.inBeat);
  if (!primary.vocalBars.length && !primary.bassBars.length)
    return { primary, cleaner: null };
  const { firstOut, lastOut, firstIn, lastIn } = blendSearchBounds(
    outgoing.track,
    incoming.track,
    position,
  );
  await measure(outgoing, outBands, firstOut, lastOut + 16);
  await measure(incoming, inBands, firstIn, lastIn + 16);
  signal.throwIfAborted();
  const alternate = compareBlend(
    outgoing,
    incoming,
    position,
    plan.clock,
    (outBeat, inBeat) => {
      const { vocalBars, bassBars } = risks(outBeat, inBeat);
      if (
        vocalBars.length > primary.vocalBars.length ||
        bassBars.length > primary.bassBars.length ||
        (vocalBars.length === primary.vocalBars.length &&
          bassBars.length === primary.bassBars.length)
      )
        return -Infinity;
      return -vocalBars.length * 4 - bassBars.length * 3;
    },
  );
  return {
    primary,
    cleaner: alternate && {
      plan: alternate,
      risks: risks(alternate.outBeat, alternate.inBeat),
    },
  };
}
