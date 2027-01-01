import { handoffPlan, handoffCurves, handoffCue } from "./handoff";
import { deckLowShelfHz, scheduleBlendBassCut } from "./blend-eq";
import { alignReviewedRates, timeAtSourceOffset, type ReviewedBlendTiming } from "./reviewed-timing";
import { detectPhraseBoundaries } from "./phrases";
import { keyLockDelayFrames } from "./key-lock-timing";
import { awaitAudioReady } from "./readiness";
import { KeyLockNode, registerKeyLock } from "./key-lock";
import {
  canFollow,
  followPlan,
  linearFollowPlan,
  type RatePoint,
} from "./follow";
import { AudioDiagnostics } from "./diagnostics";
import { captureCoachAudio } from "./coach-recording";
import { gridLoop, beatAt, timeAtBeat, tempoAt } from "./grid";
import {
  clamp,
  deckIDs,
  type Track,
  type DeckID,
} from "../music-library/types";
import {
  generate,
  normalizePattern,
  patternSteps,
  stepLevel,
  quantizedStep,
  stepTime,
  nextStepAt,
  soundingStepAt,
  type Pattern,
} from "../beat-engine/pattern";
import { synthesize } from "../beat-engine/sampler";
import { midiRecordingTime } from "../beat-engine/midi-latency";
import {
  arrangementAutomationAt,
  readArrangementAutomation,
  readArrangementAutomationMode,
  type ArrangementAutomationControl,
  type ArrangementAutomationMode,
  type ArrangementAutomationPoint,
} from "../beat-engine/arrangement-automation";
import { position, crossGains, type Region } from "./math";
export type ChannelControl =
  "low" | "mid" | "high" | "filter" | "volume" | "rate" | "echo" | "reverb";
export type PadRecordMode = "overdub" | "erase" | "replace";
export type LiveClipBars = 0 | 1 | 2 | 4;
type LiveClip = {
  step: number;
  start: number;
  bars: LiveClipBars;
  source: AudioBufferSourceNode;
  gain: GainNode;
  keyNode?: KeyLockNode;
  timing?: { at: number; offset: number; until: number; catchUpRate: number; rate: number };
};
type PadCell = readonly [enabled: boolean, velocity: number, chance: number];
type PadEdit = {
  voice: number;
  cells: { step: number; before: PadCell; after: PadCell }[];
  replacePass?: Set<number>;
};
export interface MidiPadSource {
  port: string;
  channel: number;
  note: number;
}
type HeldPad = {
  source: MidiPadSource;
  edit: PadEdit;
  cell: PadEdit["cells"][number];
};
type PatternSwitch = { name: string; pattern: Pattern; step: number };
export type ArrangementPattern = { name: string; pattern: Pattern; bars: number };
export type ArrangementTrackMix = {
  muted: boolean;
  solo: boolean;
  volume: number;
  pan: number;
};
export type ArrangementTrack = ArrangementTrackMix & {
  entries: readonly ArrangementPattern[];
  automation?: readonly ArrangementAutomationPoint[];
  automationMode?: ArrangementAutomationMode;
};
export function normalizeArrangementTrackMix(mix?: Partial<ArrangementTrackMix> | null): ArrangementTrackMix {
  return {
    muted: mix?.muted === true,
    solo: mix?.solo === true,
    volume: typeof mix?.volume === "number" && Number.isFinite(mix.volume) ? clamp(mix.volume, 0, 1) : 1,
    pan: typeof mix?.pan === "number" && Number.isFinite(mix.pan) ? clamp(mix.pan, -1, 1) : 0,
  };
}
type ArrangementLane = ArrangementTrackMix & {
  index: number;
  length: number;
  entries: PatternSwitch[];
  automation: ArrangementAutomationPoint[];
  automationMode: ArrangementAutomationMode;
  audible: boolean;
};
type SequenceNote = {
  voice: number;
  step: number;
  key: string;
  lane?: ArrangementLane;
  run?: ArrangementRun;
  amp: GainNode;
  panner?: StereoPannerNode;
  level: number;
  start: number;
  end: number;
};
type ArrangementRun = {
  name: string;
  savedKey?: string;
  start: number;
  length: number;
  loop: boolean;
  leadIn: boolean;
  tracks: ArrangementLane[];
};
export const maxArrangementTracks = 4;
export const maxArrangementPatterns = 24;
export const maxArrangementBars = 16;
function padCell(pattern: Pattern, voice: number, step: number): PadCell {
  return [
    pattern.rows[voice][step],
    pattern.velocities?.[voice][step] ?? 1,
    pattern.probabilities?.[voice][step] ?? 1,
  ];
}
function writePadCell(
  pattern: Pattern,
  voice: number,
  step: number,
  cell: PadCell,
) {
  [
    pattern.rows[voice][step],
    pattern.velocities![voice][step],
    pattern.probabilities![voice][step],
  ] = cell;
}
export const bounds: Record<ChannelControl, [number, number]> = {
  low: [-24, 12],
  mid: [-24, 12],
  high: [-24, 12],
  filter: [-1, 1],
  volume: [0, 1],
  rate: [0.75, 1.25],
  echo: [0, 1],
  reverb: [0, 1],
};
const defaults = {
  low: 0,
  mid: 0,
  high: 0,
  filter: 0,
  volume: 0.82,
  rate: 1,
  echo: 0,
  reverb: 0,
};
function smooth(param: AudioParam, value: number, ctx: AudioContext) {
  param.setTargetAtTime(value, ctx.currentTime, 0.009);
}
function biquad(ctx: AudioContext, type: BiquadFilterType, hz: number) {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = hz;
  node.Q.value = 0.707;
  return node;
}
export function waveform(buffer: AudioBuffer) {
  const frames = 1000,
    peaks = new Float32Array(frames),
    rms = new Float32Array(frames);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let bin = 0; bin < frames; bin++) {
      const from = Math.floor((bin * data.length) / frames),
        end = Math.floor(((bin + 1) * data.length) / frames);
      let sum = 0,
        n = 0,
        peak = 0;
      for (
        let i = from;
        i < end;
        i += Math.max(1, Math.floor((end - from) / 512))
      ) {
        const v = Math.abs(data[i]);
        peak = Math.max(peak, v);
        sum += v * v;
        n++;
      }
      peaks[bin] = Math.max(peaks[bin], peak);
      rms[bin] = Math.max(rms[bin], Math.sqrt(sum / Math.max(1, n)));
    }
  }
  return { peaks, rms };
}
class Channel {
  track: Track | null = null;
  buffer: AudioBuffer | null = null;
  wave: ReturnType<typeof waveform> | null = null;
  source: AudioBufferSourceNode | null = null;
  offset = 0;
  started = 0;
  loop: Region | null = null;
  loopBeats = 4;
  cues: (number | null)[] = Array(4).fill(null);
  settings = { ...defaults };
  followBpm: number | null = null;
  keyLock = false;
  keyLockRevision = 0;
  private keyNode: KeyLockNode | null = null;
  private silentInput: ConstantSourceNode | null = null;
  private keyTail: ReturnType<typeof setTimeout> | undefined;
  private retiredKeyNodes = new Set<Promise<void>>();
  private ratePlan: RatePoint[] = [];
  private scheduledUntil = 0;
  private plannedTrack: Track | null = null;
  private plannedLoop: Region | null = null;
  private plannedBpm: number | null = null;
  revision = 0;
  input: GainNode;
  low: BiquadFilterNode;
  mid: BiquadFilterNode;
  high: BiquadFilterNode;
  hp: BiquadFilterNode;
  lp: BiquadFilterNode;
  vol: GainNode;
  cross: GainNode;
  meter: AnalyserNode;
  echo: GainNode;
  reverb: GainNode;
  delay: DelayNode;
  constructor(
    readonly ctx: AudioContext,
    master: AudioNode,
    impulse: AudioBuffer,
    readonly notifyEnd: () => void,
    readonly onFollowLate: (ms: number) => void,
    readonly onFollowError: (reason: string) => void,
    readonly onKeyLockError: (reason: string) => void,
  ) {
    this.input = ctx.createGain();
    this.input.gain.value = 0.75;
    this.low = biquad(ctx, "lowshelf", deckLowShelfHz);
    this.mid = biquad(ctx, "peaking", 1200);
    this.high = biquad(ctx, "highshelf", 4000);
    this.hp = biquad(ctx, "highpass", 18);
    this.lp = biquad(ctx, "lowpass", ctx.sampleRate / 2 - 1);
    this.vol = ctx.createGain();
    this.vol.gain.value = this.settings.volume;
    this.cross = ctx.createGain();
    this.meter = ctx.createAnalyser();
    this.meter.fftSize = 256;
    this.input
      .connect(this.low)
      .connect(this.mid)
      .connect(this.high)
      .connect(this.hp)
      .connect(this.lp)
      .connect(this.vol)
      .connect(this.meter)
      .connect(this.cross)
      .connect(master);
    this.delay = ctx.createDelay(2);
    this.delay.delayTime.value = 0.36;
    const fb = ctx.createGain();
    fb.gain.value = 0.32;
    this.delay.connect(fb).connect(this.delay);
    this.echo = ctx.createGain();
    this.echo.gain.value = 0;
    this.lp.connect(this.delay).connect(this.echo).connect(this.vol);
    const verb = ctx.createConvolver();
    verb.buffer = impulse;
    this.reverb = ctx.createGain();
    this.reverb.gain.value = 0;
    this.lp.connect(verb).connect(this.reverb).connect(this.vol);
  }
  get keyLockMetrics() {
    return this.keyNode?.metrics ?? null;
  }
  get keyLockDelay() {
    return keyLockDelayFrames(this.ctx.sampleRate) / this.ctx.sampleRate;
  }
  get endTime() {
    const finalRate = this.ratePlan.at(-1);
    return (
      (finalRate?.time ?? this.started) +
      (this.buffer!.duration - (finalRate?.offset ?? this.offset)) /
        (finalRate?.rate ?? this.settings.rate) +
      (this.keyLock ? this.keyLockDelay : 0)
    );
  }
  private retireKeyNode() {
    clearTimeout(this.keyTail);
    this.silentInput?.stop();
    this.silentInput?.disconnect();
    this.silentInput = null;
    if (this.keyNode) {
      const old = this.keyNode;
      this.keyNode = null;
      const disposal = old.dispose();
      this.retiredKeyNodes.add(disposal);
      void disposal.finally(() => this.retiredKeyNodes.delete(disposal));
    }
  }
  async drainKeyNodes() {
    this.retireKeyNode();
    await Promise.all(this.retiredKeyNodes);
  }
  setKeyLock(on: boolean) {
    const live = this.playing;
    this.pause();
    this.keyLock = on;
    if (live) this.play();
  }
  private setSourceRate(rate: number, time: number) {
    this.source?.playbackRate.setValueAtTime(rate, time);
    this.keyNode?.rate.setValueAtTime(rate, time);
  }
  get playing() {
    return this.source !== null;
  }
  get currentRate() {
    return this.playing
      ? (this.ratePlan.findLast((p) => p.time <= this.ctx.currentTime)?.rate ??
          this.settings.rate)
      : this.settings.rate;
  }
  get at() {
    return this.positionAt(this.ctx.currentTime);
  }
  audiblePositionAt(time: number) {
    return this.positionAt(time - (this.keyLock ? this.keyLockDelay : 0));
  }
  audibleTimeAt(offset: number) {
    const points = this.ratePlan.length ? this.ratePlan : [
      { time: this.started, offset: this.offset, rate: this.settings.rate },
    ];
    return timeAtSourceOffset(points, offset) + (this.keyLock ? this.keyLockDelay : 0);
  }
  private positionAt(time: number) {
    const point = this.playing
      ? this.ratePlan.findLast((p) => p.time <= time)
      : undefined;
    return position(
      point?.offset ?? this.offset,
      this.playing ? time - (point?.time ?? this.started) : 0,
      point?.rate ?? this.settings.rate,
      this.buffer?.duration ?? 0,
      this.loop,
    );
  }
  scheduleFollowing() {
    if (!this.source || !this.buffer || !this.track || this.followBpm === null)
      return;
    const now = this.ctx.currentTime;
    // Keep native automation in place while its plan still has half a second
    // of coverage. A new grid, loop, or tempo takes effect on the next pump.
    if (
      this.scheduledUntil - now > 0.5 &&
      this.plannedTrack === this.track &&
      this.plannedLoop === this.loop &&
      this.plannedBpm === this.followBpm
    )
      return;
    if (!canFollow(this.track, this.followBpm)) {
      this.stopFollowing();
      this.onFollowError(
        "Following released because the edited tempo map exceeds ±25% of master BPM",
      );
      return;
    }
    const start = Math.max(now, this.started);
    const at = this.positionAt(start);
    if (this.scheduledUntil && now > this.scheduledUntil)
      this.onFollowLate((now - this.scheduledUntil) * 1000);
    this.ratePlan = this.loop
      ? followPlan(this.track, at, start, this.followBpm, this.buffer.duration, this.loop)
      : linearFollowPlan(
          this.track, at, start, this.followBpm, this.buffer.duration, this.ctx.sampleRate,
        );
    this.source.playbackRate.cancelScheduledValues(now);
    this.keyNode?.rate.cancelScheduledValues(now);
    if (start > now) this.setSourceRate(this.ratePlan[0].rate, now);
    for (const point of this.ratePlan)
      this.setSourceRate(point.rate, point.time);
    this.settings.rate = this.ratePlan[0].rate;
    this.scheduledUntil = this.loop ? start + 0.75 : Infinity;
    this.plannedTrack = this.track;
    this.plannedLoop = this.loop;
    this.plannedBpm = this.followBpm;
  }
  stopFollowing() {
    const now = this.ctx.currentTime,
      at = this.positionAt(now);
    const rate =
      this.ratePlan.findLast((p) => p.time <= now)?.rate ?? this.settings.rate;
    this.followBpm = null;
    this.ratePlan = [];
    this.scheduledUntil = 0;
    this.plannedTrack = null;
    this.plannedLoop = null;
    this.plannedBpm = null;
    this.offset = at;
    this.started = now;
    this.settings.rate = rate;
    this.source?.playbackRate.cancelScheduledValues(now);
    this.keyNode?.rate.cancelScheduledValues(now);
    this.setSourceRate(rate, now);
  }
  pause() {
    this.offset = this.at;
    if (this.followBpm === null) this.settings.rate = this.currentRate;
    this.retireKeyNode();
    this.ratePlan = [];
    this.scheduledUntil = 0;
    if (this.source) {
      const old = this.source;
      this.source = null;
      old.onended = null;
      old.stop();
      old.disconnect();
    }
  }
  play(when = this.ctx.currentTime, reviewedRates?: RatePoint[]) {
    if (this.playing || !this.buffer) return;
    if (this.offset >= this.buffer.duration - 0.001) this.offset = 0;
    const node = this.ctx.createBufferSource();
    node.buffer = this.buffer;
    node.playbackRate.value = this.settings.rate;
    if (this.loop) {
      node.loop = true;
      node.loopStart = this.loop.start;
      node.loopEnd = this.loop.end;
    }
    this.retireKeyNode();
    if (this.keyLock) {
      const keyNode = new KeyLockNode(this.ctx, when);
      this.keyNode = keyNode;
      keyNode.rate.value = this.settings.rate;
      this.silentInput = this.ctx.createConstantSource();
      this.silentInput.offset.value = 0;
      this.silentInput.connect(keyNode);
      this.silentInput.start();
      node.connect(keyNode).connect(this.input);
      keyNode.addEventListener("processorerror", () => {
        if (this.keyNode !== keyNode) return;
        const live = this.playing;
        const audibleStart = when + this.keyLockDelay;
        const preroll = this.ctx.currentTime < audibleStart;
        const offset = this.offset;
        this.pause();
        this.keyLock = false;
        if (live) {
          if (preroll) this.offset = offset;
          this.play(Math.max(this.ctx.currentTime, audibleStart));
        }
        this.onKeyLockError(
          "Key lock processor failed. Playback resumed with rate-based pitch.",
        );
      });
    } else node.connect(this.input);
    this.ratePlan = reviewedRates ?? [];
    this.scheduledUntil = 0;
    this.source = node;
    this.started = when;
    node.onended = () => {
      node.disconnect();
      const finish = () => {
        if (this.source !== node) return;
        this.source = null;
        this.offset = this.buffer?.duration ?? 0;
        this.retireKeyNode();
        this.notifyEnd();
      };
      if (!this.keyLock) finish();
      else {
        const end = this.endTime;
        const drain = () => {
          const remaining = end - this.ctx.currentTime;
          if (remaining > 0) this.keyTail = setTimeout(drain, remaining * 1000);
          else finish();
        };
        drain();
      }
    };
    if (reviewedRates) {
      for (const point of reviewedRates) this.setSourceRate(point.rate, point.time);
    } else this.scheduleFollowing();
    node.start(this.started, this.offset);
  }
  seek(seconds: number) {
    if (!this.buffer) return;
    const live = this.playing;
    this.pause();
    this.offset = clamp(seconds, 0, this.buffer.duration);
    if (
      this.loop &&
      (this.offset < this.loop.start || this.offset >= this.loop.end)
    )
      this.loop = null;
    if (live && this.offset < this.buffer.duration) this.play();
  }
  set(param: ChannelControl, value: number) {
    const v = clamp(value, ...bounds[param]);
    if (param === "rate") {
      this.stopFollowing();
      this.offset = this.at;
      this.started = this.ctx.currentTime;
      this.setSourceRate(v, this.started);
    } else if (param === "filter") {
      smooth(this.hp.frequency, 18 * 100 ** Math.max(0, v), this.ctx);
      smooth(
        this.lp.frequency,
        (this.ctx.sampleRate / 2 - 1) * 0.011 ** Math.max(0, -v),
        this.ctx,
      );
    } else
      smooth((param === "volume" ? this.vol : this[param]).gain, v, this.ctx);
    this.settings[param] = v;
  }
  setLoop(beats: number) {
    const live = this.playing;
    this.pause();
    this.loop =
      beats > 0 && this.track?.bpm
        ? gridLoop(this.track, this.offset, beats, this.buffer?.duration ?? 0)
        : null;
    if (this.loop) this.offset = this.loop.start;
    if (live) this.play();
  }
  install(track: Track, buffer: AudioBuffer) {
    this.pause();
    this.offset = 0;
    this.loop = null;
    this.cues = Array(4).fill(null);
    this.track = track;
    this.buffer = buffer;
    this.wave = waveform(buffer);
    this.set("rate", 1);
  }
}
export interface AudioEngine {
  load: (
    id: DeckID,
    t: Track,
    read: () => Promise<ArrayBuffer>,
    accept?: () => boolean,
  ) => Promise<boolean>;
  toggle: (id: DeckID, accept?: () => boolean) => Promise<void>;
  seek: (id: DeckID, s: number) => void;
  set: (id: DeckID, c: ChannelControl, v: number) => void;
  mix: (x: number) => void;
  sync: (id: DeckID) => boolean;
  follow: (id: DeckID, on: boolean) => boolean;
  setKeyLock: (id: DeckID, on: boolean) => Promise<void>;
  pad: (v: number) => Promise<void>;
}
export class WebAudioEngine implements AudioEngine {
  onTransportEnd: (id: DeckID, track: Track | null) => void = () => {};
  onTrackStarted: (id: DeckID, track: Track) => void = () => {};
  onFollowError: (reason: string) => void = () => {};
  onKeyLockError: (reason: string) => void = () => {};
  diagnostics = new AudioDiagnostics();
  private diagnosticTimer: ReturnType<typeof setInterval>;
  private followTimer: ReturnType<typeof setInterval>;
  private recoveryAttemptedAt: number | null = null;
  private get playbackDemand() {
    return (
      this.channels.A.playing ||
      this.channels.B.playing ||
      this.sequence ||
      this.metronome ||
      this.performanceDropStep !== null ||
      this.liveClips.size > 0
    );
  }
  private diagnosticState = () =>
    this.diagnostics.context(this.ctx.state, this.playbackDemand);
  ctx = new AudioContext({ latencyHint: "interactive" });
  bus = this.ctx.createGain();
  master = this.ctx.createGain();
  meter = this.ctx.createAnalyser();
  channels: Record<DeckID, Channel>;
  cross = 0.5;
  tempo = 124;
  epoch = 0;
  pattern: Pattern = generate("House");
  private patternStartStep = 0;
  private patternSwitches: PatternSwitch[] = [];
  private arrangement: ArrangementRun | null = null;
  private pendingArrangement: ArrangementRun | null = null;
  private currentArrangementEntry = 0;
  samples: AudioBuffer[] = [];
  private readonly builtInSamples: AudioBuffer[];
  sequence = false;
  padRecording = false;
  private padRecordMode: PadRecordMode = "overdub";
  private replacedVoices = new Set<number>();
  private padEdits: PadEdit[] = [];
  private heldPads = new Map<number, HeldPad>();
  private recordingStartStep: number | null = null;
  private monitored = new Map<string, number>();
  metronome = false;
  nextStep = 0;
  nextTime = 0;
  timer: ReturnType<typeof setInterval> | undefined;
  private scheduled = new Set<AudioBufferSourceNode>();
  private sequenceNodes = new Set<AudioBufferSourceNode>();
  private earlyNotes = new Map<string, { step: number; start: number }>();
  private metronomeNodes = new Set<AudioBufferSourceNode>();
  private performanceNodes = new Set<AudioBufferSourceNode>();
  private performanceDropStep: number | null = null;
  private performanceBuild = false;
  private liveClips = new Map<number, LiveClip>();
  private pendingLiveClipLaunches = new Map<number, object>();
  private liveClipProcessors = new Set<KeyLockNode>();
  private startTimes = new WeakMap<AudioBufferSourceNode, number>();
  private nominalTimes = new WeakMap<AudioBufferSourceNode, number>();
  private noteTags = new WeakMap<AudioBufferSourceNode, SequenceNote>();
  private clicks: AudioBuffer[] = [];
  private tickTimes = new Map<number, number>();
  private consumedStep = -Infinity;
  private record: MediaRecorder | null = null;
  private capture = this.ctx.createMediaStreamDestination();
  private coachRecording: ReturnType<typeof captureCoachAudio> = null;
  constructor() {
    const ctx = this.ctx,
      limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -4;
    limiter.knee.value = 2;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.09;
    this.master.gain.value = 0.8;
    this.meter.fftSize = 256;
    this.bus
      .connect(limiter)
      .connect(this.master)
      .connect(this.meter)
      .connect(ctx.destination);
    this.master.connect(this.capture);
    const impulse = ctx.createBuffer(1, ctx.sampleRate * 1.4, ctx.sampleRate);
    const data = impulse.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    this.channels = {
      A: new Channel(
        ctx,
        this.bus,
        impulse,
        () => this.onTransportEnd("A", this.channels.A.track),
        (ms) => this.diagnostics.followLate(ms),
        (reason) => this.onFollowError(reason),
        (reason) => this.onKeyLockError(reason),
      ),
      B: new Channel(
        ctx,
        this.bus,
        impulse,
        () => this.onTransportEnd("B", this.channels.B.track),
        (ms) => this.diagnostics.followLate(ms),
        (reason) => this.onFollowError(reason),
        (reason) => this.onKeyLockError(reason),
      ),
    };
    this.mix(0.5);
    this.builtInSamples = Array.from({ length: 16 }, (_, v) => synthesize(ctx, v));
    this.samples = [...this.builtInSamples];
    this.clicks = [880, 1320].map((frequency) => {
      const buffer = ctx.createBuffer(
        1,
        Math.ceil(ctx.sampleRate * 0.045),
        ctx.sampleRate,
      );
      const pcm = buffer.getChannelData(0);
      for (let i = 0; i < pcm.length; i++) {
        const t = i / ctx.sampleRate;
        pcm[i] =
          Math.sin(2 * Math.PI * frequency * t) *
          Math.exp(-t * 110) *
          Math.min(1, i / 24);
      }
      return buffer;
    });
    this.followTimer = setInterval(() => {
      this.checkHandoff();
      for (const c of Object.values(this.channels)) c.scheduleFollowing();
    }, 24);
    this.ctx.addEventListener("statechange", this.diagnosticState);
    this.diagnosticTimer = setInterval(() => this.checkAudioClock(), 300);
  }
  private checkAudioClock() {
    const { currentTime, state } = this.ctx;
    const frozen = this.diagnostics.sample(
      performance.now(),
      currentTime,
      state,
      this.playbackDemand,
    );
    if (!frozen || this.readiness || this.recoveryAttemptedAt === currentTime)
      return;
    this.recoveryAttemptedAt = currentTime;
    void this.resumeAudio(true).then(
      () => this.diagnostics.recovery(true),
      () => {
        if (this.ctx.state !== "closed") this.diagnostics.recovery(false);
      },
    );
  }
  async load(
    id: DeckID,
    t: Track,
    read: () => Promise<ArrayBuffer>,
    accept: () => boolean = () => true,
  ) {
    const ch = this.channels[id],
      rev = ++ch.revision;
    const buffer = await this.ctx.decodeAudioData(await read());
    if (ch.revision !== rev || !accept() || this.ctx.state === "closed")
      return false;
    this.preparePhrases(t, buffer);
    ch.install(t, buffer);
    return true;
  }
  async prepare(read: () => Promise<ArrayBuffer>, track?: Track) {
    const buffer = await this.ctx.decodeAudioData(await read());
    if (track) this.preparePhrases(track, buffer);
    return buffer;
  }
  private phraseCache = new WeakMap<
    AudioBuffer,
    { track: Track; beats: readonly number[] }
  >();
  private cachedPhrases(track: Track, buffer: AudioBuffer) {
    const entry = this.phraseCache.get(buffer);
    if (entry &&
        entry.track.bpm === track.bpm &&
        entry.track.firstBeat === track.firstBeat &&
        entry.track.tempoChanges === track.tempoChanges)
      return entry.beats;
  }
  preparePhrases(track: Track, buffer: AudioBuffer): readonly number[] {
    const cached = this.cachedPhrases(track, buffer);
    if (cached) return cached;
    const beats = detectPhraseBoundaries(track, buffer);
    this.phraseCache.set(buffer, { track, beats });
    return beats;
  }
  deckPhraseBeats(id: DeckID): readonly number[] {
    const { track, buffer } = this.channels[id];
    return track && buffer ? (this.cachedPhrases(track, buffer) ?? []) : [];
  }
  private handoff: {
    from: DeckID;
    to: DeckID;
    start: number;
    end: number;
    track: Track;
    started: boolean;
    initialCross: number;
    restoreIncoming: () => void;
    releaseIncoming?: () => void;
    finish: () => void;
  } | null = null;
  handoffRemaining(from: DeckID) {
    const out = this.channels[from];
    const incoming = this.channels[from === "A" ? "B" : "A"];
    if (out.loop) throw Error("Handoff requires playback without loops");
    if (incoming.playing) {
      // The previous outgoing deck may still be delivering its end callback.
      if (!incoming.loop && incoming.endTime <= this.ctx.currentTime) return null;
      throw Error("Handoff requires an idle destination");
    }
    return out.playing ? out.endTime - this.ctx.currentTime : null;
  }
  scheduleHandoff(
    from: DeckID,
    track: Track,
    buffer: AudioBuffer,
    seconds: number,
    finish: () => void,
    alignPhrases = false,
  ) {
    const to = from === "A" ? "B" : "A",
      out = this.channels[from],
      incoming = this.channels[to];
    if (this.handoff || this.handoffRemaining(from) === null)
      throw Error("Handoff requires an active deck and no pending handoff");
    const previousKeyLock = incoming.keyLock;
    const previousFollowBpm = incoming.followBpm;
    const followBpm = out.followBpm ?? previousFollowBpm;
    if (followBpm !== null && !canFollow(track, followBpm))
      throw Error(
        "Queued track needs a tempo map within the ±25% following range",
      );
    const keyLock = out.keyLock || previousKeyLock;
    const preroll = keyLock ? incoming.keyLockDelay : 0;
    const incomingSeconds =
      followBpm === null
        ? buffer.duration
        : ((beatAt(track, buffer.duration) - beatAt(track, 0)) * 60) / followBpm;
    const plan = handoffPlan(
      this.ctx.currentTime,
      out.endTime,
      Math.min(seconds, incomingSeconds / 2),
      preroll,
    );
    // Leave enough material after a phrase cue for the fade and the next preload.
    const incomingReserve = alignPhrases
      ? Math.max(plan.duration * 2, preroll + 0.15) + 0.02
      : plan.duration + 0.02;
    const cue =
      out.track && out.followBpm !== null
        ? handoffCue(
            out.track,
            out.audiblePositionAt(plan.start),
            track,
            timeAtBeat(
              track,
              beatAt(track, buffer.duration) -
                (incomingReserve * out.followBpm) / 60,
            ),
            alignPhrases,
            alignPhrases ? this.cachedPhrases(out.track, out.buffer!) : undefined,
            alignPhrases ? this.cachedPhrases(track, buffer) : undefined,
          )
        : 0;
    incoming.install(track, buffer);
    incoming.setKeyLock(keyLock);
    incoming.followBpm = followBpm;
    incoming.seek(cue);
    incoming.play(plan.start - preroll);
    this.armDeckHandoff({
      from, to, ...plan, track, started: false, initialCross: from === "A" ? 0 : 1,
      restoreIncoming: () => {
        incoming.pause();
        incoming.seek(0);
        incoming.setKeyLock(previousKeyLock);
        incoming.followBpm = previousFollowBpm;
      },
      finish,
    });
    return to;
  }
  scheduleReviewedBlend(from: DeckID, timing: ReviewedBlendTiming, finish: () => void, bassCut = 0) {
    const to = from === "A" ? "B" : "A";
    const out = this.channels[from], incoming = this.channels[to];
    const now = this.ctx.currentTime;
    const { outAt, inAt, clock } = timing;
    if (this.handoff || !out.playing || incoming.playing || out.loop || incoming.loop ||
        !out.buffer || !incoming.buffer || !incoming.track)
      throw Error("Play the reference deck with loops off and keep the incoming deck paused");
    const last = timing.checkpoints.at(-1)!;
    if (out.followBpm !== clock.followBpm ||
        (clock.followBpm === null && Math.abs(out.currentRate - clock.rate) > 0.0001) ||
        inAt < 0 || last.inAt > incoming.buffer.duration || last.outAt > out.buffer.duration)
      throw Error("Refresh the blend plan for the current deck settings");
    const preroll = incoming.keyLock ? incoming.keyLockDelay : 0;
    const start = out.audibleTimeAt(outAt);
    const end = out.audibleTimeAt(last.outAt);
    if (start < now + preroll + 0.15 || end > out.endTime || end <= start)
      throw Error("The planned entry is no longer ahead. Refresh the plan.");
    const rates = alignReviewedRates(timing, (at) => out.audibleTimeAt(at), preroll, this.ctx.sampleRate);
    const previous = { at: incoming.at, rate: incoming.settings.rate, follow: incoming.followBpm };
    incoming.set("rate", rates[0].rate);
    incoming.seek(inAt);
    incoming.play(start - preroll, rates);
    const low = incoming.settings.low;
    const cut = Number.isFinite(bassCut) ? clamp(bassCut, 0, Math.min(6, low - bounds.low[0])) : 0;
    if (cut) scheduleBlendBassCut(incoming.low.gain, low, cut, start, end);
    const restoreLow = () => {
      if (!cut) return;
      incoming.low.gain.cancelAndHoldAtTime(this.ctx.currentTime);
      smooth(incoming.low.gain, incoming.settings.low, this.ctx);
    };
    this.armDeckHandoff({
      from, to, start, end, track: incoming.track, started: false, initialCross: this.cross,
      restoreIncoming: () => {
        restoreLow();
        incoming.pause();
        incoming.set("rate", previous.rate);
        incoming.followBpm = previous.follow;
        incoming.seek(previous.at);
      },
      releaseIncoming: () => {
        restoreLow();
        incoming.stopFollowing();
      },
      finish: () => {
        out.pause();
        if (clock.followBpm !== null && incoming.track && canFollow(incoming.track, clock.followBpm)) {
          incoming.followBpm = clock.followBpm;
          incoming.scheduleFollowing();
        }
        finish();
      },
    });
  }
  private armDeckHandoff(handoff: NonNullable<WebAudioEngine["handoff"]>) {
    const { from, start, end, initialCross } = handoff;
    const curves = handoffCurves(from, initialCross);
    for (const id of deckIDs) {
      const gain = this.channels[id].cross.gain;
      gain.cancelScheduledValues(this.ctx.currentTime);
      gain.setValueAtTime(curves[id][0], this.ctx.currentTime);
      if (end > start) gain.setValueCurveAtTime(curves[id], start, end - start);
      else gain.setValueAtTime(id === handoff.to ? 1 : 0, end);
    }
    this.handoff = handoff;
  }
  cancelHandoff() {
    const h = this.handoff;
    if (!h) return;
    this.handoff = null;
    const now = this.ctx.currentTime,
      progress =
        h.end === h.start
          ? now >= h.end
            ? 1
            : 0
          : clamp((now - h.start) / (h.end - h.start), 0, 1);
    if (now < h.start) h.restoreIncoming();
    else h.releaseIncoming?.();
    for (const id of deckIDs)
      this.channels[id].cross.gain.cancelAndHoldAtTime(now);
    const finalCross = h.to === "A" ? 0 : 1;
    this.mix(h.initialCross + (finalCross - h.initialCross) * progress);
  }
  private checkHandoff() {
    const h = this.handoff;
    if (!h) return;
    if (this.ctx.currentTime >= h.start && !h.started) {
      h.started = true;
      this.onTrackStarted(h.to, h.track);
    }
    if (this.ctx.currentTime >= h.end) {
      this.handoff = null;
      this.cross = h.to === "A" ? 0 : 1;
      h.finish();
    }
  }
  async setKeyLock(id: DeckID, on: boolean) {
    const ch = this.channels[id],
      revision = ++ch.keyLockRevision;
    if (on) await registerKeyLock(this.ctx);
    if (ch.keyLockRevision !== revision || this.ctx.state === "closed") return;
    ch.setKeyLock(on);
  }
  private readiness: Promise<void> | null = null;
  async resumeAudio(restartIfStalled = false) {
    if (!this.readiness) {
      const restart = restartIfStalled
        ? async () => {
            await this.ctx.suspend();
            if (this.ctx.state !== "closed") await this.ctx.resume();
          }
        : undefined;
      const task = awaitAudioReady(this.ctx, undefined, restart);
      this.readiness = task;
      void task
        .finally(() => {
          if (this.readiness === task) this.readiness = null;
        })
        .catch(() => {});
    }
    return this.readiness;
  }
  async toggle(id: DeckID, accept: () => boolean = () => true) {
    const ch = this.channels[id];
    if (ch.playing) {
      if (accept()) ch.pause();
      return;
    }
    await this.resumeAudio();
    if (!accept()) return;
    if (ch.playing) return;
    else {
      if (
        !this.sequence &&
        !this.metronome &&
        this.performanceDropStep === null &&
        this.liveClips.size === 0 &&
        !this.channels.A.playing &&
        !this.channels.B.playing &&
        ch.track?.bpm &&
        ch.followBpm === null
      ) {
        this.setTempo(
          (tempoAt(ch.track, ch.offset) ?? ch.track.bpm) * ch.settings.rate,
        );
        this.epoch =
          this.ctx.currentTime -
          (beatAt(ch.track, ch.offset) * 60) / this.tempo;
      }
      if (ch.followBpm !== null) this.alignToMaster(id);
      ch.play();
      if (ch.playing && ch.track) this.onTrackStarted(id, ch.track);
    }
  }
  seek(id: DeckID, s: number) {
    if (Number.isFinite(s)) this.channels[id].seek(s);
  }
  set(id: DeckID, c: ChannelControl, v: number) {
    if (Number.isFinite(v)) this.channels[id].set(c, v);
  }
  mix(x: number) {
    if (!Number.isFinite(x)) return;
    this.cross = clamp(x, 0, 1);
    const gains = crossGains(this.cross);
    deckIDs.forEach((id, i) =>
      smooth(this.channels[id].cross.gain, gains[i], this.ctx),
    );
  }
  volume(v: number) {
    if (Number.isFinite(v)) smooth(this.master.gain, clamp(v, 0, 1), this.ctx);
  }
  setTempo(bpm: number) {
    if (!Number.isFinite(bpm)) return;
    bpm = clamp(bpm, 40, 240);
    for (const c of Object.values(this.channels))
      if (c.followBpm !== null && c.track && !canFollow(c.track, bpm))
        throw Error("Master tempo exceeds a following deck's ±25% range");
    for (const clip of this.liveClips.values())
      if (clip.keyNode && clip.bars)
        this.checkLiveLockRate(this.liveLoopRate(clip.source.buffer!, clip.bars, bpm));
    const tempoChanged = bpm !== this.tempo;
    const now = this.ctx.currentTime;
    const beat = ((now - this.epoch) * this.tempo) / 60;
    this.tempo = clamp(bpm, 40, 240);
    this.epoch = now - (beat * 60) / this.tempo;
    if (tempoChanged) this.retimeLiveClips(now);
    for (const c of Object.values(this.channels)) {
      smooth(c.delay.delayTime, 45 / this.tempo, this.ctx);
      if (c.followBpm !== null) {
        c.followBpm = this.tempo;
        c.scheduleFollowing();
      }
    }
    if (this.timer) {
      this.rescheduleClock();
      this.pumpClock();
    }
  }
  private alignToMaster(id: DeckID) {
    const c = this.channels[id];
    if (!c.track) return;
    const masterBeat = ((this.ctx.currentTime - this.epoch) * this.tempo) / 60;
    const at = c.at >= (c.buffer?.duration ?? 0) - 0.001 ? 0 : c.at;
    c.seek(
      timeAtBeat(
        c.track,
        Math.max(0, Math.floor(beatAt(c.track, at))) +
          (((masterBeat % 1) + 1) % 1),
      ),
    );
  }
  follow(id: DeckID, on: boolean) {
    const c = this.channels[id];
    if (!on) {
      c.stopFollowing();
      return true;
    }
    if (!c.track || !canFollow(c.track, this.tempo)) return false;
    c.followBpm = this.tempo;
    this.alignToMaster(id);
    c.scheduleFollowing();
    return true;
  }
  sync(id: DeckID) {
    const ch = this.channels[id],
      ref = this.channels[id === "A" ? "B" : "A"];
    if (!ch.track?.bpm) return false;
    const referenceBpm =
      ref.playing && ref.track ? tempoAt(ref.track, ref.at) : null;
    const bpm = referenceBpm ? referenceBpm * ref.currentRate : this.tempo;
    let pos = ch.at;
    if (
      ch.track.firstBeat !== null &&
      ref.playing &&
      ref.track?.bpm &&
      ref.track.firstBeat !== null
    ) {
      const phase = beatAt(ref.track, ref.at);
      pos = timeAtBeat(
        ch.track,
        Math.floor(beatAt(ch.track, ch.at)) + (((phase % 1) + 1) % 1),
      );
    }
    const rate = bpm / (tempoAt(ch.track, pos) ?? ch.track.bpm);
    if (rate < 0.75 || rate > 1.25) return false;
    this.setTempo(bpm);
    ch.set("rate", rate);
    ch.seek(pos);
    return true;
  }
  private playBuffer(
    buffer: AudioBuffer,
    when: number,
    level: number,
    group?: Set<AudioBufferSourceNode>,
    lane?: ArrangementLane,
    run?: ArrangementRun,
    padVoice?: number,
  ) {
    const src = this.ctx.createBufferSource(),
      amp = this.ctx.createGain();
    src.buffer = buffer;
    const gain = clamp(level, 0, 1) * 0.66;
    const panner = lane ? this.ctx.createStereoPanner() : undefined;
    amp.gain.value = lane?.audible === false ? 0 : gain * (lane?.volume ?? 1);
    src.connect(amp);
    if (lane && panner) {
      panner.pan.value = lane.pan;
      amp.connect(panner).connect(this.bus);
    } else amp.connect(this.bus);
    this.scheduled.add(src);
    group?.add(src);
    this.startTimes.set(src, when);
    if (group === this.sequenceNodes) {
      this.nominalTimes.set(src, this.nextTime);
      const voice = padVoice ?? this.samples.indexOf(buffer);
      const note: SequenceNote = {
        voice, step: this.nextStep, key: this.noteKey(voice, lane), lane, run,
        amp, panner, level: gain, start: when, end: when + buffer.duration,
      };
      this.noteTags.set(src, note);
      if (lane?.automation?.length) this.applyArrangementNoteAutomation(note, undefined, true);
    }
    src.onended = () => {
      this.scheduled.delete(src);
      group?.delete(src);
      src.disconnect();
      amp.disconnect();
      panner?.disconnect();
    };
    src.start(when);
  }
  hit(v: number, when: number, level: number) {
    if (Number.isInteger(v) && this.samples[v])
      this.playBuffer(this.samples[v], when, level);
  }
  previewSample(buffer: AudioBuffer, level: number) {
    this.playBuffer(buffer, this.ctx.currentTime, level);
  }
  setPadSample(voice: number, sample: AudioBuffer | null) {
    if (!Number.isInteger(voice) || !this.builtInSamples[voice]) return;
    this.stopLiveClip(voice);
    this.samples[voice] = sample ?? this.builtInSamples[voice];
    if (this.timer) {
      this.rescheduleClock();
      this.pumpClock();
    }
  }
  liveClipState(voice: number) {
    const clip = this.liveClips.get(voice);
    if (clip) return clip.start > this.ctx.currentTime ? "Queued" : "Playing";
    return this.pendingLiveClipLaunches.has(voice) ? "Queued" : null;
  }
  liveClipKeyLocked(voice: number) {
    return !!this.liveClips.get(voice)?.keyNode;
  }
  async launchLiveClip(voice: number, bars: LiveClipBars, keyLock = false) {
    if (![0, 1, 2, 4].includes(bars) || !Number.isInteger(voice))
      throw Error("Invalid live clip launch");
    const sample = this.samples[voice];
    if (!sample || sample === this.builtInSamples[voice])
      throw Error("Assign a WAV sample to the pad first");
    if (this.liveClips.has(voice) || this.pendingLiveClipLaunches.has(voice)) return;
    const request = {};
    this.pendingLiveClipLaunches.set(voice, request);
    try {
      if (this.ctx.state !== "running") await this.resumeAudio();
      const locked = keyLock && bars !== 0;
      if (locked) await registerKeyLock(this.ctx);
      if (this.ctx.state === "closed" || this.pendingLiveClipLaunches.get(voice) !== request) return;
      if (locked) this.checkLiveLockRate(this.liveLoopRate(sample, bars));
      this.scheduleLiveClip(voice, bars, this.nextLiveClipStep(bars, locked), locked);
    } finally {
      if (this.pendingLiveClipLaunches.get(voice) === request)
        this.pendingLiveClipLaunches.delete(voice);
    }
  }
  private nextLiveClipStep(bars: LiveClipBars, locked: boolean) {
    const division = bars ? 16 : 4;
    const lead = 0.1 + (locked ? this.liveClipDelay : 0);
    const next = nextStepAt(this.ctx.currentTime + lead, this.tempo, this.epoch);
    return Math.ceil(next / division) * division;
  }
  private get liveClipDelay() {
    return keyLockDelayFrames(this.ctx.sampleRate) / this.ctx.sampleRate;
  }
  private liveLoopRate(sample: AudioBuffer, bars: Exclude<LiveClipBars, 0>, tempo = this.tempo) {
    return (sample.duration * tempo) / (bars * 240);
  }
  private checkLiveLockRate(rate: number) {
    if (rate < 0.75 || rate > 1.25)
      throw Error("Loop Key lock needs 0.75×–1.25× speed. Adjust the clip length or bar count, or turn loop Key lock off.");
  }
  private retimeLiveClips(now: number) {
    for (const [voice, clip] of [...this.liveClips]) {
      if (clip.start > now) {
        const locked = !!clip.keyNode;
        const enoughLead = stepTime(clip.step, this.tempo, this.epoch) > now + this.liveClipDelay + 0.02;
        this.stopLiveClip(voice);
        this.scheduleLiveClip(voice, clip.bars,
          locked && !enoughLead ? this.nextLiveClipStep(clip.bars, true) : clip.step, locked);
      } else if (clip.bars) {
        const sample = clip.source.buffer!;
        const rate = this.liveLoopRate(sample, clip.bars);
        if (clip.keyNode && clip.timing) {
          // The processor already holds the next 200 ms. Correct the resulting
          // phase difference gradually, keeping the source and processor running.
          const previous = clip.timing;
          const offset = previous.offset +
            (Math.min(now, previous.until) - previous.at) * previous.catchUpRate +
            Math.max(0, now - previous.until) * previous.rate;
          const expected = (now + this.liveClipDelay - this.epoch - clip.step * 15 / this.tempo) * rate;
          const error = expected - offset;
          const duration = Math.max(0.75, Math.abs(error) / 0.1);
          const catchUpRate = rate + error / duration;
          const until = now + duration;
          for (const param of [clip.source.playbackRate, clip.keyNode.rate]) {
            param.cancelScheduledValues(now);
            param.setValueAtTime(catchUpRate, now);
            param.setValueAtTime(rate, until);
          }
          clip.timing = { at: now, offset, until, catchUpRate, rate };
        } else clip.source.playbackRate.setValueAtTime(rate, now);
      }
    }
  }
  private scheduleLiveClip(voice: number, bars: LiveClipBars, step: number, locked = false) {
    const ctx = this.ctx;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const sample = this.samples[voice];
    const start = Math.max(ctx.currentTime, stepTime(step, this.tempo, this.epoch));
    const sourceStart = locked ? start - this.liveClipDelay : start;
    source.buffer = sample;
    if (bars) {
      source.loop = true;
      source.playbackRate.value = this.liveLoopRate(sample, bars);
    }
    const level = 0.66 * this.pattern.volumes[voice];
    const clip: LiveClip = { step, start, bars, source, gain };
    if (locked) {
      const keyNode = new KeyLockNode(ctx, sourceStart);
      const rate = source.playbackRate.value;
      keyNode.rate.value = rate;
      this.liveClipProcessors.add(keyNode);
      clip.keyNode = keyNode;
      clip.timing = { at: sourceStart, offset: 0, until: sourceStart, catchUpRate: rate, rate };
      keyNode.addEventListener("processorerror", () => {
        if (this.liveClips.get(voice) !== clip) return;
        this.stopLiveClip(voice);
        this.onKeyLockError("Live loop stopped because its key-lock processor failed.");
      });
      gain.gain.value = 0;
      gain.gain.setValueAtTime(level, start);
      source.connect(keyNode).connect(gain);
    } else {
      gain.gain.value = level;
      source.connect(gain);
    }
    gain.connect(this.bus);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      const keyNode = clip.keyNode;
      if (keyNode) void keyNode.dispose().finally(() => this.liveClipProcessors.delete(keyNode));
      if (this.liveClips.get(voice) === clip) this.liveClips.delete(voice);
    };
    this.liveClips.set(voice, clip);
    source.start(sourceStart);
  }
  stopLiveClip(voice: number) {
    this.pendingLiveClipLaunches.delete(voice);
    const clip = this.liveClips.get(voice);
    if (!clip) return;
    this.liveClips.delete(voice);
    const now = this.ctx.currentTime;
    if (clip.start >= now) {
      clip.gain.gain.cancelScheduledValues(now);
      clip.gain.gain.value = 0;
      clip.source.stop(now);
    }
    else {
      clip.gain.gain.setValueAtTime(clip.gain.gain.value, now);
      clip.gain.gain.linearRampToValueAtTime(0, now + 0.01);
      clip.source.stop(now + 0.01);
    }
  }
  async pad(v: number, velocity = 1, inputOffsetMs = 0, midi?: MidiPadSource) {
    if (
      !Number.isInteger(v) ||
      v < 0 ||
      v >= 16 ||
      !Number.isFinite(velocity) ||
      velocity <= 0 ||
      velocity > 1
    )
      return;
    if (this.ctx.state !== "running") await this.resumeAudio();
    this.applyDuePatternSwitch();
    this.heldPads.delete(v);
    const now = this.ctx.currentTime;
    const recordTime = midiRecordingTime(now, inputOffsetMs);
    const countInComplete =
      this.recordingStartStep === null ||
      Math.min(recordTime, now) >=
        stepTime(this.recordingStartStep, this.tempo, this.epoch);
    const capturing = this.padRecording && this.sequence && countInComplete;
    const erasing = capturing && this.padRecordMode === "erase";
    if (!erasing)
      this.hit(v, now, (this.pattern.volumes[v] ?? 0.74) * velocity);
    if (capturing) {
      const absolute = quantizedStep(
          recordTime,
          this.tempo,
          this.epoch,
          this.pattern.swing ?? 0,
        ),
        steps = patternSteps(this.pattern),
        step = this.patternIndex(absolute, steps);
      const p = normalizePattern(this.pattern);
      const edit: PadEdit = { voice: v, cells: [] };
      if (this.padRecordMode === "replace" && !this.replacedVoices.has(v)) {
        this.replacedVoices.add(v);
        edit.replacePass = this.replacedVoices;
        p.rows[v].fill(false, 0, steps);
      }
      if (erasing) p.rows[v][step] = false;
      else writePadCell(p, v, step, [true, velocity, 1]);
      for (let index = 0; index < steps; index++) {
        const before = padCell(this.pattern, v, index);
        const after = padCell(p, v, index);
        if (before.some((value, i) => value !== after[i]))
          edit.cells.push({ step: index, before, after });
      }
      if (edit.cells.length) this.rememberPadEdit(edit);
      if (midi && !erasing) {
        const cell = edit.cells.find((entry) => entry.step === step) ?? {
          step,
          before: padCell(this.pattern, v, step),
          after: padCell(p, v, step),
        };
        this.heldPads.set(v, { source: midi, edit, cell });
      }
      this.cancelPadNotes(p, v, absolute);
      if (!erasing)
        this.monitored.set(
          v + ":" + absolute,
          stepTime(absolute, this.tempo, this.epoch, this.pattern.swing ?? 0),
        );
      this.setPattern(p);
    }
  }
  private rememberPadEdit(edit: PadEdit) {
    this.padEdits.push(edit);
    if (this.padEdits.length > 64) this.padEdits.shift();
  }
  midiPadPressure(
    port: string,
    channel: number,
    note: number | null,
    pressure: number,
  ) {
    this.applyDuePatternSwitch();
    if (
      !this.padRecording ||
      !this.sequence ||
      !Number.isFinite(pressure) ||
      pressure <= 0 ||
      pressure > 1
    )
      return false;
    let pattern: Pattern | undefined;
    for (const [voice, { source, edit, cell }] of this.heldPads) {
      if (
        source.port !== port ||
        source.channel !== channel ||
        (note !== null && source.note !== note) ||
        pressure <= cell.after[1]
      )
        continue;
      if (
        !padCell(this.pattern, voice, cell.step).every(
          (value, i) => value === cell.after[i],
        )
      ) {
        this.heldPads.delete(voice);
        continue;
      }
      pattern ??= normalizePattern(this.pattern);
      if (!edit.cells.includes(cell)) {
        if (!edit.cells.length) this.rememberPadEdit(edit);
        edit.cells.push(cell);
      }
      cell.after = [true, pressure, cell.after[2]];
      writePadCell(pattern, voice, cell.step, cell.after);
    }
    if (!pattern) return false;
    this.setPattern(pattern);
    return true;
  }
  releaseMidiPads(port: string, channel?: number, note?: number) {
    for (const [voice, { source }] of this.heldPads)
      if (
        source.port === port &&
        (channel === undefined || source.channel === channel) &&
        (note === undefined || source.note === note)
      )
        this.heldPads.delete(voice);
  }
  private cancelPadNotes(
    pattern: Pattern,
    voice: number,
    monitoredStep?: number,
  ) {
    const steps = patternSteps(pattern);
    const now = this.ctx.currentTime;
    for (const source of this.sequenceNodes) {
      const tag = this.noteTags.get(source);
      if (
        tag?.voice === voice &&
        (tag.lane === undefined || tag.lane === this.arrangement?.tracks[0]) &&
        (tag.step === monitoredStep ||
          !pattern.rows[voice][this.patternIndex(tag.step, steps)]) &&
        (this.startTimes.get(source) ?? 0) > now
      ) {
        source.stop();
        this.earlyNotes.delete(tag.key);
        this.sequenceNodes.delete(source);
        this.scheduled.delete(source);
      }
    }
  }
  get canUndoPadRecording() {
    return this.padEdits.length > 0;
  }
  get activePadRecordMode() {
    return this.padRecordMode;
  }
  undoPadRecording() {
    const edit = this.padEdits.pop();
    if (!edit) return;
    this.heldPads.delete(edit.voice);
    const p = normalizePattern(this.pattern);
    for (const { step, before, after } of edit.cells) {
      if (padCell(p, edit.voice, step).every((value, i) => value === after[i]))
        writePadCell(p, edit.voice, step, before);
    }
    edit.replacePass?.delete(edit.voice);
    this.cancelPadNotes(p, edit.voice);
    this.setPattern(p);
  }
  replacePattern(pattern: Pattern) {
    this.patternSwitches = [];
    this.arrangement = null;
    this.pendingArrangement = null;
    this.patternStartStep = 0;
    this.setPattern(pattern);
    this.clearPadEdits();
  }
  private clearPadEdits() {
    this.padEdits = [];
    this.heldPads.clear();
    this.replacedVoices = new Set();
  }
  private patternIndex(step: number, length: number) {
    return (((step - this.patternStartStep) % length) + length) % length;
  }
  get queuedPatternName() {
    return this.patternSwitches[0]?.name ?? null;
  }
  get arrangementPosition() {
    if (this.arrangement) return this.currentArrangementEntry;
    return this.pendingArrangement ? 0 : null;
  }
  get arrangementName() {
    return this.arrangement?.name ?? null;
  }
  get arrangementSavedKey() {
    return this.arrangement?.savedKey;
  }
  get queuedArrangementName() {
    return this.pendingArrangement?.name ?? null;
  }
  get arrangementMixer(): readonly ArrangementTrackMix[] {
    return (this.arrangement ?? this.pendingArrangement)?.tracks ?? [];
  }
  setArrangementTrackMix<K extends keyof ArrangementTrackMix>(index: number, control: K, value: ArrangementTrackMix[K]) {
    this.applyDuePatternSwitch();
    const run = this.arrangement ?? this.pendingArrangement;
    const lane = run?.tracks[index];
    if (!run || !lane) return;
    Object.assign(lane, normalizeArrangementTrackMix({ ...lane, [control]: value }));
    const allTracks = control === "muted" || control === "solo";
    if (allTracks) this.updateArrangementAudibility(run.tracks);
    for (const source of this.sequenceNodes) {
      const tag = this.noteTags.get(source);
      if (!tag?.lane || (allTracks ? !run.tracks.includes(tag.lane) : tag.lane !== lane)) continue;
      if (tag.lane.automation.length)
        this.applyArrangementNoteAutomation(tag, control === "pan" ? "pan" : "volume");
      else if (control === "pan" && tag.panner) smooth(tag.panner.pan, lane.pan, this.ctx);
      else smooth(tag.amp.gain, tag.lane.audible ? tag.level * tag.lane.volume : 0, this.ctx);
    }
  }
  private applyArrangementNoteAutomation(note: SequenceNote, control?: ArrangementAutomationControl, initial = false) {
    const { run, lane, amp, panner } = note;
    if (!run || !lane || !panner) return;
    const now = this.ctx.currentTime;
    const cutoff = Math.min(
      run.loop ? Infinity : run.start + run.length,
      run === this.arrangement ? this.pendingArrangement?.start ?? Infinity : Infinity,
    );
    if (lane.automationMode === "linear") {
      this.applyArrangementNoteRamps(note, run, lane, panner, cutoff, control, initial);
      return;
    }
    const start = Math.min(cutoff - 1, Math.max(
      note.step,
      soundingStepAt(Math.max(now, note.start), this.tempo, this.epoch),
    ));
    const valuesAt = (step: number) => {
      const bar = Math.floor(((step - run.start) % run.length) / 16) + 1;
      const auto = arrangementAutomationAt(lane.automation, bar);
      return {
        volume: lane.audible ? note.level * lane.volume * auto.volume : 0,
        pan: clamp(lane.pan + auto.pan, -1, 1),
      };
    };
    const params = { volume: amp.gain, pan: panner.pan };
    const controls = control ? [control] : (["volume", "pan"] as const);
    let values = valuesAt(start);
    for (const key of controls) {
      if (initial) params[key].value = values[key];
      else {
        params[key].cancelScheduledValues(now);
        smooth(params[key], values[key], this.ctx);
      }
    }
    // A sample tail can cross a bar even when no new note plays there.
    for (let step = (Math.floor(start / 16) + 1) * 16; step < cutoff; step += 16) {
      const time = stepTime(step, this.tempo, this.epoch);
      if (time >= note.end) break;
      const next = valuesAt(step);
      for (const key of controls)
        if (next[key] !== values[key]) params[key].setTargetAtTime(next[key], Math.max(now, time), 0.009);
      values = next;
    }
  }
  private applyArrangementNoteRamps(
    note: SequenceNote,
    run: ArrangementRun,
    lane: ArrangementLane,
    panner: StereoPannerNode,
    cutoff: number,
    control: ArrangementAutomationControl | undefined,
    initial: boolean,
  ) {
    const now = this.ctx.currentTime;
    const anchor = Math.max(now, note.start);
    const stepAtTime = (time: number) => ((time - this.epoch) * this.tempo) / 15;
    const start = Math.min(cutoff, stepAtTime(anchor));
    const end = Math.min(cutoff, stepAtTime(note.end));
    const valuesAt = (step: number, before = false) => {
      const elapsed = Math.max(0, step - run.start);
      let local = elapsed % run.length;
      if (before && local === 0 && elapsed > 0) local = run.length;
      const mix = arrangementAutomationAt(lane.automation, local / 16 + 1, "linear", before && step > run.start);
      return {
        volume: lane.audible ? note.level * lane.volume * mix.volume : 0,
        pan: lane.pan + mix.pan,
      };
    };
    const params = { volume: note.amp.gain, pan: panner.pan };
    const controls = control ? [control] : (["volume", "pan"] as const);
    const output = (key: ArrangementAutomationControl, value: number) => key === "pan" ? clamp(value, -1, 1) : value;
    // Keep a short dezipper for live fader moves on already sounding notes.
    const settled = control && !initial && anchor === now && end > start
      ? Math.min(end, stepAtTime(now + 0.009), (Math.floor(start / 16) + 1) * 16 - 0.000001)
      : start;
    let current = Math.max(start, settled);
    let values = valuesAt(current, current === cutoff);
    for (const key of controls) {
      const param = params[key];
      const value = output(key, values[key]);
      if (initial) param.value = value;
      else param.cancelAndHoldAtTime(now);
      if (current > start) param.linearRampToValueAtTime(value, stepTime(current, this.tempo, this.epoch));
      else param.setValueAtTime(value, anchor);
    }
    while (current < end) {
      const boundary = (Math.floor(current / 16) + 1) * 16;
      const nextStep = Math.min(boundary, end);
      const atBoundary = nextStep === boundary;
      const time = Math.max(anchor, stepTime(nextStep, this.tempo, this.epoch));
      const next = valuesAt(nextStep, atBoundary);
      for (const key of controls) {
        const param = params[key];
        if (key === "pan" && next.pan !== values.pan) {
          // Preserve the slope until the pan reaches the stereo limits.
          const edges = next.pan > values.pan ? [-1, 1] : [1, -1];
          for (const edge of edges) {
            const fraction = (edge - values.pan) / (next.pan - values.pan);
            if (fraction > 0 && fraction < 1)
              param.linearRampToValueAtTime(edge, stepTime(current + fraction * (nextStep - current), this.tempo, this.epoch));
          }
        }
        param.linearRampToValueAtTime(output(key, next[key]), time);
      }
      current = nextStep;
      values = next;
      if (atBoundary && current < end) {
        values = valuesAt(current);
        for (const key of controls) {
          const value = output(key, values[key]);
          if (value !== output(key, next[key])) params[key].setValueAtTime(value, time);
        }
      }
    }
  }
  private updateArrangementAudibility(tracks: ArrangementLane[]) {
    const hasSolo = tracks.some((track) => track.solo);
    for (const track of tracks) track.audible = !track.muted && (!hasSolo || track.solo);
  }
  private earlyHitStarted(step: number) {
    return [...this.earlyNotes.values()].some(
      (hit) => hit.step === step && hit.start <= this.ctx.currentTime,
    );
  }
  private nextPatternBar() {
    const next = nextStepAt(
      this.ctx.currentTime + 0.001,
      this.tempo,
      this.epoch,
    );
    let step = Math.ceil(next / 16) * 16;
    // The outgoing downbeat may already have sounded with negative microtiming.
    if (this.earlyHitStarted(step)) step += 16;
    return step;
  }
  queuePattern(name: string, pattern: Pattern) {
    this.applyDuePatternSwitch();
    if (this.arrangement || this.pendingArrangement)
      throw Error("Stop the arrangement before queueing a pattern");
    if (!this.sequence)
      throw Error("Start the pattern before queueing a switch");
    this.checkPendingSwitch();
    this.patternSwitches = [
      { name, pattern: normalizePattern(pattern), step: this.nextPatternBar() },
    ];
    this.rescheduleClock();
    this.pumpClock();
  }
  cancelPatternSwitch() {
    this.applyDuePatternSwitch();
    if (!this.patternSwitches.length) return;
    this.checkPendingSwitch();
    this.patternSwitches = [];
    this.rescheduleClock();
    this.pumpClock();
  }
  private checkPendingSwitch() {
    const pending = this.patternSwitches[0];
    if (pending && this.earlyHitStarted(pending.step))
      throw Error("The queued switch has already started");
  }
  async playArrangement(
    entries: readonly ArrangementPattern[],
    name = "Arrangement",
    loop = false,
  ) {
    await this.playArrangementTracks([{ entries, ...normalizeArrangementTrackMix() }], name, loop);
  }
  async playArrangementTracks(tracks: readonly ArrangementTrack[], name: string, loop: boolean, savedKey?: string) {
    if (!tracks.length || tracks.length > maxArrangementTracks || !tracks.some((track) => track.entries.length))
      throw Error("Add 1 to 24 patterns to the arrangement");
    const lanes = tracks.map(({ entries, automation, automationMode, ...mix }, index): ArrangementLane => {
      if (entries.length > maxArrangementPatterns) throw Error("A track can hold up to 24 patterns");
      let length = 0;
      const switches = entries.map(({ name, pattern, bars }) => {
        if (!Number.isInteger(bars) || bars < 1 || bars > maxArrangementBars)
          throw Error("Each arrangement entry needs 1 to 16 bars");
        const step = length;
        length += bars * 16;
        return { name, pattern: normalizePattern(pattern), step };
      });
      return {
        index, length, entries: switches,
        automation: readArrangementAutomation(automation, Math.floor(length / 16)),
        automationMode: readArrangementAutomationMode(automationMode),
        ...normalizeArrangementTrackMix(mix), audible: true,
      };
    });
    this.updateArrangementAudibility(lanes);
    if (this.ctx.state !== "running") await this.resumeAudio();
    this.applyDuePatternSwitch();
    this.checkPendingSwitch();
    if (this.pendingArrangement && this.earlyHitStarted(this.pendingArrangement.start))
      throw Error("The queued arrangement has already started");
    const start = this.nextPatternBar();
    this.patternSwitches = [];
    this.pendingArrangement = {
      name,
      savedKey,
      start,
      length: Math.max(...lanes.map((lane) => lane.length)),
      loop,
      tracks: lanes,
      leadIn: this.pendingArrangement?.leadIn ?? this.sequence,
    };
    this.sequence = true;
    if (this.timer) {
      this.rescheduleClock();
      this.pumpClock();
    } else this.startClock();
  }
  private applyDuePatternSwitch() {
    const now = this.ctx.currentTime;
    const step = soundingStepAt(now, this.tempo, this.epoch);
    const pending = this.pendingArrangement;
    const starting = pending && step >= pending.start;
    if (starting) {
      this.arrangement = pending;
      this.pendingArrangement = null;
    }
    if (this.arrangement) {
      if (this.arrangement.loop || step < this.arrangement.start + this.arrangement.length) {
        const entry = this.arrangementEntryAt(this.arrangement, this.arrangement.tracks[0], step);
        if (entry) {
          if (starting || entry.step !== this.patternStartStep)
            this.activatePattern(normalizePattern(entry.pattern), entry.step);
          this.currentArrangementEntry = entry.index + 1;
        } else if (starting || this.currentArrangementEntry !== 0) {
          this.currentArrangementEntry = 0;
          this.resetPadCapture(false, "overdub");
          this.clearPadEdits();
          this.monitored.clear();
        }
      } else {
        this.arrangement = null;
        if (this.pendingArrangement) this.pendingArrangement.leadIn = false;
        else this.sequence = false;
        this.resetPadCapture(false, "overdub");
        this.monitored.clear();
        this.earlyNotes.clear();
        this.stopIdleClock();
      }
    }
    const queued = this.patternSwitches[0];
    if (queued && step >= queued.step) {
      this.patternSwitches = [];
      this.activatePattern(queued.pattern, queued.step);
    }
  }
  private activatePattern(pattern: Pattern, step: number) {
    this.pattern = pattern;
    this.patternStartStep = step;
    this.resetPadCapture(false, "overdub");
    this.clearPadEdits();
    this.monitored.clear();
  }
  private arrangementEntryAt(run: ArrangementRun, lane: ArrangementLane, step: number) {
    const elapsed = step - run.start;
    if (elapsed < 0 || (!run.loop && elapsed >= run.length)) return;
    const local = elapsed % run.length;
    if (local >= lane.length) return;
    const index = lane.entries.findLastIndex((entry) => entry.step <= local);
    const entry = lane.entries[index];
    return { ...entry, index, step: step - local + entry.step };
  }
  get padCountInRemaining() {
    if (this.recordingStartStep === null) return 0;
    const step = soundingStepAt(this.ctx.currentTime, this.tempo, this.epoch);
    return Math.max(
      0,
      Math.min(4, Math.ceil((this.recordingStartStep - step) / 4)),
    );
  }
  setPadRecording(
    on: boolean,
    countIn = false,
    mode: PadRecordMode = "overdub",
  ) {
    if (on && (!this.sequence || this.arrangementPosition === 0))
      throw Error("Start the pattern before recording pads");
    const hadCountIn = this.padCountInRemaining > 0;
    this.resetPadCapture(on, mode);
    if (on && countIn) {
      const nextStep = nextStepAt(
        this.ctx.currentTime + 0.02,
        this.tempo,
        this.epoch,
      );
      this.recordingStartStep = Math.ceil(nextStep / 4) * 4 + 16;
    }
    if (this.timer && (hadCountIn || this.recordingStartStep !== null)) {
      this.rescheduleClock();
      this.pumpClock();
    }
  }
  private resetPadCapture(on: boolean, mode: PadRecordMode) {
    this.padRecording = on;
    this.heldPads.clear();
    this.padRecordMode = mode;
    this.replacedVoices = new Set();
    this.recordingStartStep = null;
  }
  setPattern(pattern: Pattern) {
    this.pattern = normalizePattern(pattern);
    if (this.timer) {
      this.rescheduleClock();
      this.pumpClock();
    }
  }
  private stopNodes(nodes: Set<AudioBufferSourceNode>, futureOnly = false) {
    for (const source of nodes)
      if (
        !futureOnly ||
        Math.min(
          this.nominalTimes.get(source) ?? Infinity,
          this.startTimes.get(source) ?? 0,
        ) > this.ctx.currentTime
      ) {
        source.stop();
        nodes.delete(source);
        this.scheduled.delete(source);
        const tag = this.noteTags.get(source);
        if (tag) this.earlyNotes.delete(tag.key);
      }
  }
  private consumeTicks() {
    for (const [step, time] of this.tickTimes)
      if (time <= this.ctx.currentTime) {
        this.consumedStep = Math.max(this.consumedStep, step);
        this.tickTimes.delete(step);
      }
  }
  private rescheduleClock() {
    this.applyDuePatternSwitch();
    this.consumeTicks();
    this.tickTimes.clear();
    this.stopNodes(this.sequenceNodes, true);
    this.stopNodes(this.metronomeNodes, true);
    this.stopNodes(this.performanceNodes, true);
    for (const source of this.sequenceNodes) {
      const note = this.noteTags.get(source);
      if (note?.lane?.automation.length && (note.run === this.arrangement || note.run === this.pendingArrangement))
        this.applyArrangementNoteAutomation(note);
    }
    this.nextStep = nextStepAt(
      this.ctx.currentTime + 0.001,
      this.tempo,
      this.epoch,
      this.arrangement ? 0 : this.pattern.swing ?? 0,
    );
    this.nextStep = Math.max(this.nextStep, this.consumedStep + 1);
    this.nextTime = this.schedulerStepTime();
  }
  private startClock() {
    if (this.timer) return;
    this.consumedStep = -Infinity;
    this.tickTimes.clear();
    this.rescheduleClock();
    this.pumpClock();
    this.timer = setInterval(() => this.pumpClock(), 24);
  }
  private pumpClock() {
    this.applyDuePatternSwitch();
    if (this.performanceDropStep !== null && !this.performanceDropPending) {
      this.performanceDropStep = null;
      this.stopIdleClock();
    }
    if (!this.sequence && !this.metronome && this.performanceDropStep === null) return;
    this.consumeTicks();
    for (const [key, hit] of this.earlyNotes)
      if (hit.step <= this.consumedStep) this.earlyNotes.delete(key);
    for (const [key, time] of this.monitored)
      if (time < this.ctx.currentTime - 0.1) this.monitored.delete(key);
    while (this.nextTime < this.ctx.currentTime + 0.2) {
      if (this.nextTime < this.ctx.currentTime - 0.004)
        this.diagnostics.missedStep(
          (this.ctx.currentTime - this.nextTime) * 1000,
        );
      else {
        this.tickTimes.set(this.nextStep, this.nextTime);
        const when = Math.max(this.ctx.currentTime, this.nextTime);
        this.schedulePerformanceHit(when);
        const run = this.arrangementAtStep(this.nextStep);
        const countInAllowed = this.sequence && this.schedulePatternStep(when, run);
        const countInStart = (this.recordingStartStep ?? -Infinity) - 16;
        const countInClick =
          countInAllowed &&
          this.nextStep >= countInStart &&
          this.nextStep < countInStart + 16;
        if ((this.metronome || countInClick) && this.nextStep % 4 === 0)
          this.playBuffer(
            this.clicks[
              this.nextStep % 16 === 0 || this.nextStep === countInStart ? 1 : 0
            ],
            when,
            0.22,
            this.metronomeNodes,
          );
      }
      this.nextStep++;
      this.nextTime = this.schedulerStepTime();
      if (this.nextTime < this.ctx.currentTime - 0.1) this.rescheduleClock();
    }
  }
  get performanceDropPending() {
    return (
      this.performanceDropStep !== null &&
      stepTime(this.performanceDropStep, this.tempo, this.epoch) > this.ctx.currentTime
    );
  }
  async queuePerformanceDrop(build: boolean) {
    if (this.ctx.state !== "running") await this.resumeAudio();
    if (this.ctx.state === "closed") return;
    this.cancelPerformanceDrop();
    const next = nextStepAt(this.ctx.currentTime + 0.12, this.tempo, this.epoch);
    this.performanceDropStep = Math.ceil(next / 16) * 16 + (build ? 16 : 0);
    this.performanceBuild = build;
    if (this.timer) {
      this.rescheduleClock();
      this.pumpClock();
    } else this.startClock();
  }
  cancelPerformanceDrop() {
    this.performanceDropStep = null;
    this.stopNodes(this.performanceNodes, true);
    this.stopIdleClock();
  }
  private schedulePerformanceHit(when: number) {
    if (this.performanceDropStep === null) return;
    const remaining = this.performanceDropStep - this.nextStep;
    if (remaining === 0) {
      this.playBuffer(this.samples[15], when, 0.85, this.performanceNodes);
    } else if (this.performanceBuild && [16, 12, 8, 6, 4, 3, 2, 1].includes(remaining)) {
      this.playBuffer(
        this.samples[1], when, 0.85 - remaining * 0.033, this.performanceNodes,
      );
    }
  }
  private schedulerStepTime() {
    const queued = this.patternSwitches[0];
    const pattern = queued && this.nextStep >= queued.step ? queued.pattern : this.pattern;
    const swing = this.arrangementAtStep(this.nextStep) ? 0 : pattern.swing ?? 0;
    return stepTime(this.nextStep, this.tempo, this.epoch, swing);
  }
  private schedulePatternStep(when: number, run: ArrangementRun | null) {
    if (run) {
      let primaryLive = false;
      for (const lane of run.tracks) {
        const entry = this.arrangementEntryAt(run, lane, this.nextStep);
        if (!entry) continue;
        const current = lane.index === 0 && run === this.arrangement && entry.step === this.patternStartStep;
        if (current) primaryLive = true;
        const pattern = current ? this.pattern : entry.pattern;
        const nominal = stepTime(this.nextStep, this.tempo, this.epoch, pattern.swing);
        this.schedulePatternNotes(pattern, entry.step, nominal, current, lane, run);
      }
      return primaryLive;
    }
    if (this.pendingArrangement?.leadIn === false) return false;
    const incoming = this.patternSwitches[0];
    if (incoming && this.nextStep >= incoming.step) {
      const nominal = stepTime(this.nextStep, this.tempo, this.epoch, incoming.pattern.swing);
      this.schedulePatternNotes(incoming.pattern, incoming.step, nominal, false);
      return false;
    }
    this.schedulePatternNotes(this.pattern, this.patternStartStep, when, true);
    return true;
  }
  private noteKey(voice: number, lane?: ArrangementLane) {
    return `${lane?.index ?? "pattern"}:${voice}:${this.nextStep}`;
  }
  private schedulePatternNotes(pattern: Pattern, origin: number, when: number, live: boolean, lane?: ArrangementLane, run?: ArrangementRun) {
    pattern.rows.forEach((_row, voice) => {
      const level = stepLevel(pattern, voice, this.nextStep - origin);
      const key = this.noteKey(voice, lane);
      if (level <= 0 || this.earlyNotes.has(key) || (live && this.monitored.has(`${voice}:${this.nextStep}`))) return;
      const start = Math.max(this.ctx.currentTime, when + (pattern.microtiming?.[voice] ?? 0));
      this.playBuffer(this.samples[voice], start, level, this.sequenceNodes, lane, run, voice);
      if (start < this.nextTime) this.earlyNotes.set(key, { step: this.nextStep, start });
    });
  }
  private arrangementAtStep(step: number) {
    const pending = this.pendingArrangement;
    return pending && step >= pending.start ? pending : this.arrangement;
  }
  async sequenceToggle() {
    if (this.ctx.state !== "running") await this.resumeAudio();
    if (this.sequence) {
      this.stopSequence();
      return;
    }
    this.sequence = true;
    this.startClock();
  }
  async metronomeToggle() {
    if (this.ctx.state !== "running") await this.resumeAudio();
    if (this.metronome) {
      this.stopMetronome();
      return;
    }
    this.metronome = true;
    if (this.timer) {
      this.rescheduleClock();
      this.pumpClock();
    }
    this.startClock();
  }
  stopMetronome() {
    this.metronome = false;
    this.stopNodes(this.metronomeNodes);
    if (this.timer && this.padCountInRemaining > 0) {
      this.rescheduleClock();
      this.pumpClock();
    }
    this.stopIdleClock();
  }
  stopSequence() {
    this.applyDuePatternSwitch();
    this.patternSwitches = [];
    this.arrangement = null;
    this.pendingArrangement = null;
    this.sequence = false;
    this.setPadRecording(false);
    this.monitored.clear();
    this.earlyNotes.clear();
    this.stopNodes(this.sequenceNodes);
    this.stopIdleClock();
  }
  private stopIdleClock() {
    if (!this.sequence && !this.metronome && this.performanceDropStep === null) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
  get step() {
    const count = patternSteps(this.pattern);
    return this.sequence && (this.pendingArrangement?.leadIn || this.arrangementPosition !== 0)
      ? this.patternIndex(
          soundingStepAt(
            this.ctx.currentTime,
            this.tempo,
            this.epoch,
            this.pattern.swing ?? 0,
          ),
          count,
        )
      : -1;
  }
  async recordToggle(onSave: (blob: Blob) => void) {
    if (this.ctx.state !== "running") await this.resumeAudio();
    if (this.record) {
      this.record.stop();
      this.record = null;
      return;
    }
    const recorder = new MediaRecorder(this.capture.stream),
      chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    recorder.onstop = () =>
      onSave(new Blob(chunks, { type: recorder.mimeType }));
    recorder.start(1000);
    this.record = recorder;
  }
  get recording() {
    return this.record !== null;
  }
  startCoachRecording() {
    this.coachRecording?.discard();
    const recording = captureCoachAudio(this.ctx, this.capture.stream);
    if (!recording) return null;
    const release = () => {
      if (this.coachRecording === capture) this.coachRecording = null;
    };
    const capture = {
      start: recording.start,
      discard: () => {
        recording.discard();
        release();
      },
      finish: () => recording.finish().finally(release),
    };
    this.coachRecording = capture;
    return capture;
  }
  playCoachExcerpt(buffer: AudioBuffer, start: number, duration: number, loop: boolean, ended: () => void) {
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    // The capture already includes the master gain. Bypass the capture tap on replay.
    source.connect(this.ctx.destination);
    source.onended = () => {
      source.disconnect();
      ended();
    };
    const setLoopRange = (offset: number, length: number) => {
      const end = Math.min(offset + length, buffer.duration);
      if (offset >= source.loopEnd) {
        source.loopEnd = end;
        source.loopStart = offset;
      } else {
        source.loopStart = offset;
        source.loopEnd = end;
      }
    };
    if (loop) {
      source.loop = true;
      setLoopRange(start, duration);
      source.start(0, start);
    } else source.start(0, start, duration);
    return { stop: () => source.stop(), setLoopRange };
  }
  async dispose() {
    this.cancelHandoff();
    this.cancelPerformanceDrop();
    this.pendingLiveClipLaunches.clear();
    for (const voice of this.liveClips.keys()) this.stopLiveClip(voice);
    clearInterval(this.followTimer);
    clearInterval(this.diagnosticTimer);
    this.ctx.removeEventListener("statechange", this.diagnosticState);
    this.stopSequence();
    this.stopMetronome();
    this.stopNodes(this.scheduled);
    this.record?.stop();
    this.coachRecording?.discard();
    deckIDs.forEach((id) => this.channels[id].pause());
    await Promise.all(
      [...Object.values(this.channels).map((c) => c.drainKeyNodes()),
        ...[...this.liveClipProcessors].map((node) => node.dispose())],
    );
    await this.ctx.close();
  }
}
