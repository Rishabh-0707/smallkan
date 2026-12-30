import type { WebAudioEngine } from "../packages/audio-engine/engine";
import { dispatchMidiPerformance } from "../packages/beat-engine/midi-performance";
import type { MidiPerformanceBinding } from "../packages/beat-engine/midi-mapping";
import { generate } from "../packages/beat-engine/pattern";

const cycleSeconds = 12;
const loopPad = 13;
const chopPad = 14;
const scenes = ["Break", "Groove"] as const;
const bindings: MidiPerformanceBinding[] = [
  { target: "clip-launch:13", binding: { channel: 0, note: 71 } },
  { target: "clip-shot:14", binding: { channel: 0, note: 72 } },
  { target: "clip-stop:13", binding: { channel: 0, note: 73 } },
  { target: "scene:break", binding: { channel: 0, note: 74 } },
  { target: "scene:groove", binding: { channel: 0, note: 75 } },
];

export function prepareLiveMidi(engine: WebAudioEngine, subtractClips: GainNode) {
  const { ctx } = engine;
  const fixtures = [generate("UK garage"), generate("Breakbeat")];
  const clip = (seconds: number, hz: number) => {
    const buffer = ctx.createBuffer(1, Math.round(seconds * ctx.sampleRate), ctx.sampleRate);
    const pcm = buffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) pcm[i] = 0.1 * Math.sin(2 * Math.PI * hz * i / ctx.sampleRate);
    return buffer;
  };
  engine.setPadSample(loopPad, clip(1.8, 440));
  engine.setPadSample(chopPad, clip(0.4, 660));
  const loopMeter = ctx.createAnalyser();
  loopMeter.fftSize = 4096;
  const samples = new Float32Array(loopMeter.fftSize);
  const counters = { loopLaunches: 0, chops: 0, sceneSwitches: 0, stops: 0, maxPitchErrorHz: 0 };
  const live = (voice: number) => engine["liveClips"].get(voice);
  let phase: "idle" | "first" | "second" = "idle";
  let nextCycle = 1;
  let loopSource: AudioBufferSourceNode | undefined;
  let heardChop = false;

  async function send(note: number) {
    let command: Promise<void> | undefined;
    const dispatched = dispatchMidiPerformance(Uint8Array.of(0x90, note, 100), bindings, {
      launchClip(voice, oneShot) {
        command = engine.launchLiveClip(voice, oneShot ? 0 : 1, !oneShot);
      },
      stopClip(voice) { engine.stopLiveClip(voice); },
      launchScene(key) {
        const index = key === "break" ? 0 : 1;
        command = engine.playArrangement([{ name: scenes[index], pattern: fixtures[index], bars: 1 }], scenes[index], true);
      },
    });
    if (!dispatched) throw Error("Live MIDI note did not dispatch");
    await command;
  }

  return {
    counters,
    async tick(elapsed: number) {
      if (phase === "idle") {
        if (elapsed < nextCycle) return;
        nextCycle += cycleSeconds;
        await send(74);
        await send(71);
        const loop = live(loopPad);
        if (!loop?.keyNode || loop.step % 16) throw Error("MIDI loop did not queue key lock on a bar");
        loopSource = loop.source;
        loop.gain.connect(loopMeter);
        loop.gain.connect(subtractClips);
        heardChop = false;
        phase = "first";
        return;
      }
      if (elapsed >= nextCycle) throw Error("MIDI clip and scene cycle did not complete before the next launch");
      if (phase === "first") {
        const loop = live(loopPad);
        if (!loop || ctx.currentTime < loop.start + 0.22 || engine.arrangementName !== scenes[0]) return;
        loopMeter.getFloatTimeDomainData(samples);
        let first = -1, last = -1, crossings = 0;
        for (let i = 1; i < samples.length; i++) {
          if (samples[i - 1] <= 0 && samples[i] > 0) {
            if (first < 0) first = i;
            last = i;
            crossings++;
          }
        }
        const error = Math.abs(440 - (crossings - 1) * ctx.sampleRate / (last - first));
        if (!Number.isFinite(error) || error > 5) throw Error("MIDI loop did not render at its original pitch");
        counters.maxPitchErrorHz = Math.max(counters.maxPitchErrorHz, error);
        counters.loopLaunches++;
        counters.sceneSwitches++;
        await send(72);
        const chop = live(chopPad);
        if (!chop || chop.source.loop || chop.step % 4) throw Error("MIDI chop did not queue a one-shot on a beat");
        chop.gain.connect(subtractClips);
        await send(75);
        phase = "second";
        return;
      }
      heardChop ||= engine.liveClipState(chopPad) === "Playing";
      if (engine.arrangementName !== scenes[1] || !heardChop) return;
      if (live(loopPad)?.source !== loopSource || !engine.liveClipKeyLocked(loopPad))
        throw Error("Scene switch interrupted the key-locked MIDI loop");
      counters.sceneSwitches++;
      counters.chops++;
      await send(73);
      if (engine.liveClipState(loopPad)) throw Error("MIDI stop left a clip running");
      counters.stops++;
      phase = "idle";
    },
    verify(seconds: number) {
      if (counters.stops < Math.max(1, Math.floor(seconds / cycleSeconds) - 1))
        throw Error("Live set did not complete enough MIDI clip and scene cycles");
    },
  };
}
