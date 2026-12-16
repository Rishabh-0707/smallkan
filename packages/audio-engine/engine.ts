import { AudioDiagnostics } from "./diagnostics";
import { gridLoop, beatAt, timeAtBeat, tempoAt } from "./grid";
import {
  clamp,
  deckIDs,
  type Track,
  type DeckID,
} from "../music-library/types";
import { generate, type Pattern } from "../beat-engine/pattern";
import { synthesize } from "../beat-engine/sampler";
import { position, crossGains, type Region } from "./math";
export type ChannelControl =
  "low" | "mid" | "high" | "filter" | "volume" | "rate" | "echo" | "reverb";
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
  cues: (number | null)[] = Array(4).fill(null);
  settings = { ...defaults };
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
  ) {
    this.input = ctx.createGain();
    this.input.gain.value = 0.75;
    this.low = biquad(ctx, "lowshelf", 250);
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
  get playing() {
    return this.source !== null;
  }
  get at() {
    return position(
      this.offset,
      this.playing ? this.ctx.currentTime - this.started : 0,
      this.settings.rate,
      this.buffer?.duration ?? 0,
      this.loop,
    );
  }
  pause() {
    this.offset = this.at;
    if (this.source) {
      const old = this.source;
      this.source = null;
      old.onended = null;
      old.stop();
      old.disconnect();
    }
  }
  play() {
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
    node.connect(this.input);
    this.source = node;
    this.started = this.ctx.currentTime;
    node.onended = () => {
      node.disconnect();
      if (this.source === node) {
        this.source = null;
        this.offset = this.buffer?.duration ?? 0;
        this.notifyEnd();
      }
    };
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
      this.offset = this.at;
      this.started = this.ctx.currentTime;
      this.source?.playbackRate.setValueAtTime(v, this.started);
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
  ) => Promise<boolean>;
  toggle: (id: DeckID) => Promise<void>;
  seek: (id: DeckID, s: number) => void;
  set: (id: DeckID, c: ChannelControl, v: number) => void;
  mix: (x: number) => void;
  sync: (id: DeckID) => boolean;
  pad: (v: number) => Promise<void>;
}
export class WebAudioEngine implements AudioEngine {
  onTransportEnd = () => {};
  diagnostics = new AudioDiagnostics();
  private diagnosticTimer: ReturnType<typeof setInterval>;
  private diagnosticState = () =>
    this.diagnostics.context(
      this.ctx.state,
      this.channels.A.playing || this.channels.B.playing || this.sequence,
    );
  ctx = new AudioContext({ latencyHint: "interactive" });
  bus = this.ctx.createGain();
  master = this.ctx.createGain();
  meter = this.ctx.createAnalyser();
  channels: Record<DeckID, Channel>;
  cross = 0.5;
  tempo = 124;
  epoch = 0;
  pattern: Pattern = generate("House");
  samples: AudioBuffer[] = [];
  sequence = false;
  nextStep = 0;
  nextTime = 0;
  timer: ReturnType<typeof setInterval> | undefined;
  private scheduled = new Set<AudioBufferSourceNode>();
  private record: MediaRecorder | null = null;
  private capture = this.ctx.createMediaStreamDestination();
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
      A: new Channel(ctx, this.bus, impulse, () => this.onTransportEnd()),
      B: new Channel(ctx, this.bus, impulse, () => this.onTransportEnd()),
    };
    this.mix(0.5);
    this.samples = Array.from({ length: 16 }, (_, v) => synthesize(ctx, v));
    this.ctx.addEventListener("statechange", this.diagnosticState);
    this.diagnosticTimer = setInterval(
      () =>
        this.diagnostics.sample(
          performance.now(),
          this.ctx.currentTime,
          this.ctx.state,
          this.channels.A.playing || this.channels.B.playing || this.sequence,
        ),
      300,
    );
  }
  async load(id: DeckID, t: Track, read: () => Promise<ArrayBuffer>) {
    const ch = this.channels[id],
      rev = ++ch.revision;
    const buffer = await this.ctx.decodeAudioData(await read());
    if (ch.revision !== rev) return false;
    ch.install(t, buffer);
    return true;
  }
  async toggle(id: DeckID) {
    await this.ctx.resume();
    const ch = this.channels[id];
    if (ch.playing) ch.pause();
    else {
      if (
        !this.sequence &&
        !this.channels.A.playing &&
        !this.channels.B.playing &&
        ch.track?.bpm
      ) {
        this.setTempo(
          (tempoAt(ch.track, ch.offset) ?? ch.track.bpm) * ch.settings.rate,
        );
        this.epoch =
          this.ctx.currentTime -
          (beatAt(ch.track, ch.offset) * 60) / this.tempo;
      }
      ch.play();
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
    const beat = ((this.ctx.currentTime - this.epoch) * this.tempo) / 60;
    this.tempo = clamp(bpm, 40, 240);
    this.epoch = this.ctx.currentTime - (beat * 60) / this.tempo;
    for (const c of Object.values(this.channels))
      smooth(c.delay.delayTime, 45 / this.tempo, this.ctx);
  }
  sync(id: DeckID) {
    const ch = this.channels[id],
      ref = this.channels[id === "A" ? "B" : "A"];
    if (!ch.track?.bpm) return false;
    const referenceBpm =
      ref.playing && ref.track ? tempoAt(ref.track, ref.at) : null;
    const bpm = referenceBpm ? referenceBpm * ref.settings.rate : this.tempo;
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
    ch.set("rate", rate);
    this.setTempo(bpm);
    ch.seek(pos);
    return true;
  }
  hit(v: number, when: number, level: number) {
    if (!Number.isInteger(v) || !this.samples[v]) return;
    const src = this.ctx.createBufferSource(),
      amp = this.ctx.createGain();
    src.buffer = this.samples[v];
    amp.gain.value = clamp(level, 0, 1) * 0.66;
    src.connect(amp).connect(this.bus);
    this.scheduled.add(src);
    src.onended = () => {
      this.scheduled.delete(src);
      src.disconnect();
      amp.disconnect();
    };
    src.start(when);
  }
  async pad(v: number) {
    await this.ctx.resume();
    this.hit(v, this.ctx.currentTime, this.pattern.volumes[v] ?? 0.74);
  }
  async sequenceToggle() {
    await this.ctx.resume();
    if (this.sequence) {
      this.stopSequence();
      return;
    }
    this.sequence = true;
    const tick = 15 / this.tempo;
    this.nextStep = Math.ceil((this.ctx.currentTime - this.epoch) / tick);
    this.nextTime = this.epoch + this.nextStep * tick;
    const pump = () => {
      while (this.nextTime < this.ctx.currentTime + 0.095) {
        if (this.nextTime < this.ctx.currentTime - 0.004)
          this.diagnostics.missedStep(
            (this.ctx.currentTime - this.nextTime) * 1000,
          );
        if (this.nextTime >= this.ctx.currentTime - 0.004) {
          const step = ((this.nextStep % 16) + 16) % 16;
          this.pattern.rows.forEach((row, v) => {
            if (
              row[step] &&
              !this.pattern.muted[v] &&
              (this.pattern.solo === null || this.pattern.solo === v)
            )
              this.hit(
                v,
                Math.max(this.ctx.currentTime, this.nextTime),
                this.pattern.volumes[v],
              );
          });
        }
        this.nextStep++;
        this.nextTime += 15 / this.tempo;
        if (this.nextTime < this.ctx.currentTime - 0.1) {
          this.nextStep = Math.ceil(
            ((this.ctx.currentTime - this.epoch) * this.tempo) / 15,
          );
          this.nextTime = this.epoch + (this.nextStep * 15) / this.tempo;
        }
      }
    };
    pump();
    this.timer = setInterval(pump, 24);
  }
  stopSequence() {
    clearInterval(this.timer);
    this.sequence = false;
    for (const s of this.scheduled) s.stop();
  }
  get step() {
    return this.sequence
      ? ((Math.floor(((this.ctx.currentTime - this.epoch) * this.tempo) / 15) %
          16) +
          16) %
          16
      : -1;
  }
  async recordToggle(onSave: (blob: Blob) => void) {
    await this.ctx.resume();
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
  async dispose() {
    clearInterval(this.diagnosticTimer);
    this.ctx.removeEventListener("statechange", this.diagnosticState);
    this.stopSequence();
    this.record?.stop();
    deckIDs.forEach((id) => this.channels[id].pause());
    await this.ctx.close();
  }
}
