import type { WebAudioEngine } from "../packages/audio-engine/engine";
import type { DeckID, Track } from "../packages/music-library/types";
import { PreloadedQueue } from "../packages/music-library/preloaded-queue";
import type { QueueItem } from "../packages/music-library/preparation-types";

export async function exerciseLiveSet(
  engine: WebAudioEngine,
  seconds: number,
  report: (value: object) => Promise<void>,
  withKeyLock: boolean,
) {
  const ctx = engine.ctx as AudioContext & {
    readonly sinkId?: string | { readonly type: "none" };
  };
  const clipSeconds = 14;
  const tracks: Track[] = [0, 1].map((index) => ({
    id: "live-set-" + index,
    title: "Live set fixture " + index,
    artist: "",
    genre: "",
    bpm: 120,
    key: null,
    firstBeat: 0,
    duration: clipSeconds,
    source: "practice",
    status: "Manual",
  }));
  const fixtures = tracks.map((_track, index) => {
    const buffer = ctx.createBuffer(
      1,
      ctx.sampleRate * clipSeconds,
      ctx.sampleRate,
    );
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / ctx.sampleRate;
      samples[i] = 0.16 * Math.sin(2 * Math.PI * (220 + index * 110) * t);
    }
    return buffer;
  });

  let ordinal = 0;
  let head: QueueItem = { id: "0", trackId: tracks[1].id };
  let pending = false;
  let transitionError: string | undefined;
  const completed = { gapless: 0, crossfades: 0 };
  const expectedDeck = (index: number): DeckID => (index % 2 ? "B" : "A");
  const trackIndex = (track: Track) => tracks.indexOf(track);
  let started = ctx.currentTime;
  let previous = started;
  let previousWall = performance.now();
  let failedProbe:
    | { previous: number; clock: number; wallDeltaMs: number; reason: string }
    | undefined;
  let checks = 0;
  let signalChecks = 0;
  const layered = {
    twoSecondFades: 0,
    fourSecondFades: 0,
    beatLabProbes: 0,
    lockedBeatLabProbes: 0,
    keyLockPasses: 0,
    keyLockBlocks: 0,
    keyLockShortBlocks: 0,
    keyLockWarmupProbes: 0,
  };
  const snapshot = () => ({
    elapsed: ctx.currentTime - started,
    checks,
    signalChecks,
    ...completed,
    ...(withKeyLock ? layered : {}),
    diagnostics: engine.diagnostics.snapshot(),
    contextState: ctx.state,
    sink: typeof ctx.sinkId === "object" ? ctx.sinkId.type : "system",
    outputTimestamp: ctx.getOutputTimestamp(),
    failedProbe,
  });
  const queue = new PreloadedQueue({
    head: async () => head,
    track: (id) => tracks.find((track) => track.id === id),
    decode: async (track) => fixtures[trackIndex(track)],
    consume: async (id) => id === head.id,
    restore: async () => true,
    remaining: (id) => {
      const channel = engine.channels[id];
      return channel.playing && channel.buffer
        ? (channel.buffer.duration - channel.at) / channel.currentRate
        : null;
    },
    schedule: (from, track, buffer, fade, done) => {
      if (from !== expectedDeck(ordinal))
        throw Error("Live-set deck order changed");
      pending = true;
      return engine.scheduleHandoff(from, track, buffer, fade, () => {
        if (fade === 0) completed.gapless++;
        else completed.crossfades++;
        if (fade === 2) layered.twoSecondFades++;
        if (fade === 4) layered.fourSecondFades++;
        ordinal++;
        head = { id: String(ordinal), trackId: tracks[(ordinal + 1) % 2].id };
        pending = false;
        done();
        queue.seconds = [0, 2, 4][ordinal % 3];
      });
    },
    cancel: () => engine.cancelHandoff(),
    changed: () => {},
    notice: (message) => {
      transitionError = message;
    },
  });
  try {
    engine.channels.A.install(tracks[0], fixtures[0]);
    engine.mix(0);
    if (withKeyLock) {
      engine.set("A", "rate", 1.12);
      engine.onKeyLockError = (message) => {
        transitionError = message;
      };
      await engine.setKeyLock("A", true);
    }
    await engine.toggle("A");
    await engine.sequenceToggle();
    if (!withKeyLock) await engine.metronomeToggle();
    // Probe the deck mix independently of the metronome and drum bus.
    const meter = ctx.createAnalyser();
    meter.fftSize = 256;
    engine.channels.A.cross.connect(meter);
    engine.channels.B.cross.connect(meter);
    const samples = new Float32Array(meter.fftSize);
    const drums = ctx.createAnalyser();
    drums.fftSize = 4096;
    const drumSamples = new Float32Array(drums.fftSize);
    const invert = ctx.createGain();
    if (withKeyLock) {
      // Cancel the deck sum before measuring the bus. Beat Lab is the only
      // other contributor in this mode.
      invert.gain.value = -1;
      for (const channel of Object.values(engine.channels))
        channel.cross.connect(invert);
      invert.connect(drums);
      engine.bus.connect(drums);
    }
    queue.arm("A", 0);
    started = previous = ctx.currentTime;
    previousWall = performance.now();
    const deadline = previousWall + (seconds + 10) * 1000;
    let lockedOrdinal = 0;
    let lockStarted = started;
    let lastBeatLabSignal = started;
    let lockedBeatLabStart = 0;
    let lockedPitch = false;
    const pitchMeter = ctx.createAnalyser();
    pitchMeter.fftSize = 4096;
    const pitchSamples = new Float32Array(pitchMeter.fftSize);
    if (withKeyLock) {
      for (const channel of Object.values(engine.channels))
        channel.cross.connect(pitchMeter);
    }
    let nextReport = 60;
    while (ctx.currentTime - started < seconds) {
      await new Promise((resolve) => setTimeout(resolve, 75));
      const clock = ctx.currentTime;
      const wall = performance.now();
      if (clock <= previous || wall > deadline) {
        const reason =
          clock <= previous
            ? "No audio clock advance"
            : "Wall deadline expired";
        failedProbe = {
          previous,
          clock,
          wallDeltaMs: wall - previousWall,
          reason,
        };
        throw Error(reason + " during live set");
      }
      previous = clock;
      previousWall = wall;
      if (transitionError) throw Error(transitionError);
      const active = expectedDeck(ordinal);
      const channel = engine.channels[active];
      if (withKeyLock) {
        drums.getFloatTimeDomainData(drumSamples);
        if (drumSamples.some((value) => Math.abs(value) > 0.001)) {
          lastBeatLabSignal = clock;
          layered.beatLabProbes++;
          if (channel.keyLock && clock - lockStarted >= 0.3)
            layered.lockedBeatLabProbes++;
        }
        if (!engine.sequence || clock - lastBeatLabSignal > 1)
          throw Error("Beat Lab signal stopped during live set");
        if (lockedOrdinal !== ordinal) {
          engine.set(active, "rate", 1.12);
          await engine.setKeyLock(active, true);
          lockedOrdinal = ordinal;
          lockStarted = ctx.currentTime;
          lockedPitch = false;
          lockedBeatLabStart = layered.lockedBeatLabProbes;
        }
        if (channel.keyLock && clock - lockStarted >= 0.3) {
          pitchMeter.getFloatTimeDomainData(pitchSamples);
          const hz = positiveCrossingFrequency(pitchSamples, ctx.sampleRate);
          const expectedHz = active === "A" ? 220 : 330;
          if (Math.abs(hz / expectedHz - 1) < 0.03) lockedPitch = true;
          if (
            (channel.buffer!.duration - channel.at) / channel.currentRate <=
            queue.seconds + 1.5
          ) {
            const metrics = channel.keyLockMetrics;
            if (
              channel.currentRate !== 1.12 ||
              !lockedPitch ||
              !metrics ||
              metrics.blocks < 200
            )
              throw Error(
                "Key lock did not render at the original pitch and changed playback rate",
              );
            if (layered.lockedBeatLabProbes === lockedBeatLabStart)
              throw Error("Beat Lab did not render during key lock");
            layered.keyLockPasses++;
            layered.keyLockBlocks += metrics.blocks;
            layered.keyLockShortBlocks += metrics.shortBlocks;
            // The queue's sample-timed handoff requires two direct decks.
            await engine.setKeyLock(active, false);
          }
        }
      }
      await queue.tick();
      if (!pending && !engine.channels[expectedDeck(ordinal)].playing)
        throw Error("Live set lost its active deck");
      meter.getFloatTimeDomainData(samples);
      if (samples.some((value) => Math.abs(value) > 0.0001)) {
        checks++;
        signalChecks++;
      } else if (
        withKeyLock &&
        channel.keyLock &&
        ctx.currentTime - lockStarted < 0.3
      ) {
        layered.keyLockWarmupProbes++;
      } else {
        checks++;
        throw Error("Deck mix was silent during live set");
      }
      if (clock - started >= nextReport) {
        await report(snapshot());
        nextReport += 60;
      }
    }
    if (
      !completed.gapless ||
      !completed.crossfades ||
      completed.gapless + completed.crossfades <
        Math.floor(seconds / clipSeconds) - 1
    )
      throw Error("Live set did not complete both transition types");
    if (
      withKeyLock &&
      (layered.keyLockPasses < ordinal ||
        !layered.twoSecondFades ||
        !layered.fourSecondFades)
    )
      throw Error(
        "Live set did not verify key lock and concurrent Beat Lab output",
      );
    const result = snapshot();
    queue.arm(null);
    meter.disconnect();
    await engine.dispose();
    return {
      ...result,
      closed: ctx.state,
      playing: Object.values(engine.channels).some(
        (channel) => channel.playing,
      ),
      sequence: engine.sequence,
    };
  } catch (error) {
    await report(snapshot());
    queue.arm(null);
    await engine.dispose();
    throw error;
  }
}

function positiveCrossingFrequency(samples: Float32Array, rate: number) {
  let first = -1;
  let last = -1;
  let count = 0;
  for (let i = 1; i < samples.length; i++) {
    if (samples[i - 1] <= 0 && samples[i] > 0) {
      if (first < 0) first = i;
      last = i;
      count++;
    }
  }
  return count < 2 ? 0 : ((count - 1) * rate) / (last - first);
}
