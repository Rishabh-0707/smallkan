import type { WebAudioEngine } from "../packages/audio-engine/engine";
import type { DeckID, Track } from "../packages/music-library/types";
import { PreloadedQueue } from "../packages/music-library/preloaded-queue";
import type { QueueItem } from "../packages/music-library/preparation-types";

export async function exerciseLiveSet(
  engine: WebAudioEngine,
  seconds: number,
  report: (value: object) => Promise<void>,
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
  const snapshot = () => ({
    elapsed: ctx.currentTime - started,
    checks,
    signalChecks,
    ...completed,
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
    await engine.toggle("A");
    await engine.sequenceToggle();
    await engine.metronomeToggle();
    // Probe the deck mix independently of the metronome and drum bus.
    const meter = ctx.createAnalyser();
    meter.fftSize = 256;
    engine.channels.A.cross.connect(meter);
    engine.channels.B.cross.connect(meter);
    const samples = new Float32Array(meter.fftSize);
    queue.arm("A", 0);
    started = previous = ctx.currentTime;
    previousWall = performance.now();
    const deadline = previousWall + (seconds + 10) * 1000;
    let nextReport = 60;
    while (ctx.currentTime - started < seconds) {
      await new Promise((resolve) => setTimeout(resolve, 75));
      const clock = ctx.currentTime;
      const wall = performance.now();
      if (clock <= previous || wall > deadline) {
        const reason =
          clock <= previous ? "No audio clock advance" : "Wall deadline expired";
        failedProbe = { previous, clock, wallDeltaMs: wall - previousWall, reason };
        throw Error(reason + " during live set");
      }
      previous = clock;
      previousWall = wall;
      if (transitionError) throw Error(transitionError);
      await queue.tick();
      if (!pending && !engine.channels[expectedDeck(ordinal)].playing)
        throw Error("Live set lost its active deck");
      meter.getFloatTimeDomainData(samples);
      checks++;
      if (samples.some((value) => Math.abs(value) > 0.0001)) signalChecks++;
      else throw Error("Deck mix was silent during live set");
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
