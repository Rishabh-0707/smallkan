import probeUrl from "./live-set-probe.ts?worker&url";
import type { WebAudioEngine } from "../packages/audio-engine/engine";
import { beatAt, tempoAt, timeAtBeat } from "../packages/audio-engine/grid";
import type { DeckID, Track } from "../packages/music-library/types";
import { PreloadedQueue } from "../packages/music-library/preloaded-queue";
import type { QueueItem } from "../packages/music-library/preparation-types";
import { prepareLiveMidi } from "./live-set-midi";

export async function exerciseLiveSet(
  engine: WebAudioEngine,
  seconds: number,
  report: (value: object) => Promise<void>,
  withKeyLock: boolean,
  withMidi: boolean,
) {
  const ctx = engine.ctx as AudioContext & {
    readonly sinkId?: string | { readonly type: "none" };
  };
  const phraseOrigins = [8, 12];
  const detectedFixturePhrases: (readonly number[])[] = [];
  const clipSeconds = withKeyLock ? 26 : 14;
  const tracks: Track[] = [0, 1].map((index) => ({
    id: "live-set-" + index,
    title: "Live set fixture " + index,
    artist: "",
    genre: "",
    bpm: withKeyLock ? 108 + 4 * index : 120,
    key: null,
    firstBeat: withKeyLock ? 0.14 * (index + 1) : 0,
    duration: clipSeconds,
    source: "practice",
    status: "Manual",
    tempoChanges: withKeyLock
      ? [
          { time: 2.1, bpm: 116 - 6 * index },
          { time: 9.5, bpm: 110 + 4 * index },
          { time: 12.2, bpm: 114 - 6 * index },
          { time: 15.7, bpm: 112 - 2 * index },
          { time: 17.2, bpm: 108 + 8 * index },
        ]
      : undefined,
  }));
  const fixtures = tracks.map((track, index) => {
    const origin = phraseOrigins[index];
    if (withKeyLock) track.duration = timeAtBeat(track, origin + 34.2);
    const buffer = ctx.createBuffer(
      1,
      Math.round(ctx.sampleRate * track.duration),
      ctx.sampleRate,
    );
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / ctx.sampleRate;
      const beat = withKeyLock ? beatAt(track, t) : 0;
      const beatIndex = Math.floor(beat);
      const section = beat < origin ? 0 : 1 + Math.floor((beat - origin) / 16);
      const amplitude =
        withKeyLock && beat - beatIndex < 0.1
          ? (beatIndex - origin) % 16 === 0
            ? 0.7
            : 0.4
          : withKeyLock && section % 2
            ? 0.055
            : 0.23;
      samples[i] = amplitude * Math.sin(2 * Math.PI * (220 + index * 110) * t);
    }
    if (withKeyLock) {
      const markers = engine.preparePhrases(track, buffer);
      detectedFixturePhrases.push(markers);
      if (!markers.includes(origin))
        throw Error(
          `Fixture ${index} did not detect its structural changes: ${markers.join(", ")}`,
        );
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
  let midi: ReturnType<typeof prepareLiveMidi> | undefined;
  const layered = {
    twoSecondFades: 0,
    fourSecondFades: 0,
    beatLabProbes: 0,
    lockedBeatLabProbes: 0,
    keyLockPasses: 0,
    keyLockBlocks: 0,
    keyLockShortBlocks: 0,
    lockedGapless: 0,
    lockedCrossfades: 0,
    followedGapless: 0,
    followedCrossfades: 0,
    mappedRateChanges: 0,
    overlapPitchProbes: 0,
    deckBlocks: 0,
    silentDeckBlocks: 0,
    phaseAlignedGapless: 0,
    phaseAlignedCrossfades: 0,
    maxBoundaryPhaseError: 0,
    maxOverlapPhaseError: 0,
    maxRenderedBeatSeparationMs: 0,
    phraseAlignedGapless: 0,
    phraseAlignedCrossfades: 0,
    maxPhrasePhaseError: 0,
    maxRenderedPhraseSeparationMs: 0,
  };
  const snapshot = () => ({
    elapsed: ctx.currentTime - started,
    checks,
    signalChecks,
    ...completed,
    ...(withKeyLock ? { ...layered, detectedFixturePhrases } : {}),
    diagnostics: engine.diagnostics.snapshot(),
    contextState: ctx.state,
    sink: typeof ctx.sinkId === "object" ? ctx.sinkId.type : "system",
    outputTimestamp: ctx.getOutputTimestamp(),
    failedProbe,
    midi: midi?.counters,
  });
  const masterBpm = 120;
  const verifiedRates = { A: new Set<number>(), B: new Set<number>() };
  let overlapPitch = false;
  let audibleStart = 0;
  let audibleEnd = 0;
  const renderedBeats: number[][] = [[], []];
  const renderedPhrases: number[][] = [[], []];
  const phaseErrorAt = (time: number, cycle = 1) => {
    const [a, b] = Object.values(engine.channels).map(
      (channel) =>
        beatAt(channel.track!, channel.audiblePositionAt(time)) -
        (cycle === 16 ? phraseOrigins[trackIndex(channel.track!)] : 0),
    );
    const distance = a - b;
    return Math.abs(distance - cycle * Math.round(distance / cycle));
  };
  let probe: AudioWorkletNode | undefined;
  let finishProbe: (() => void) | undefined;
  const queue = new PreloadedQueue({
    head: async () => head,
    track: (id) => tracks.find((track) => track.id === id),
    decode: async (track) => fixtures[trackIndex(track)],
    consume: async (id) => id === head.id,
    restore: async () => true,
    remaining: (id) => engine.handoffRemaining(id),
    schedule: (from, track, buffer, fade, done) => {
      if (from !== expectedDeck(ordinal))
        throw Error("Live-set deck order changed");
      if (withKeyLock) {
        const metrics = engine.channels[from].keyLockMetrics;
        const rates = verifiedRates[from];
        if (rates.size < 2 || !metrics || metrics.blocks < 200)
          throw Error(
            `Incomplete pitch verification for deck ${from} at handoff ${ordinal + 1} (${rates.size} mapped rates)`,
          );
        layered.keyLockPasses++;
        layered.mappedRateChanges += rates.size - 1;
        layered.keyLockBlocks += metrics.blocks;
        layered.keyLockShortBlocks += metrics.shortBlocks;
      }
      pending = true;
      const to = engine.scheduleHandoff(
        from,
        track,
        buffer,
        fade,
        () => {
          if (withKeyLock) {
            if (
              !Object.values(engine.channels).every(
                (channel) => channel.keyLock,
              )
            )
              transitionError = "Key lock was released during a handoff";
            if (fade === 0) layered.lockedGapless++;
            else if (overlapPitch) layered.lockedCrossfades++;
            else
              transitionError =
                "Both locked pitches were not rendered during a crossfade";
            if (
              Object.values(engine.channels).every(
                (channel) => channel.followBpm === masterBpm,
              )
            ) {
              if (fade === 0) layered.followedGapless++;
              else if (overlapPitch) layered.followedCrossfades++;
            } else
              transitionError = "Tempo following was released during a handoff";
            if (fade === 0) {
              layered.phaseAlignedGapless++;
              layered.phraseAlignedGapless++;
            } else {
              const [first, second] = renderedBeats.map((beats) =>
                beats.filter(
                  (time) =>
                    time >= audibleStart + 0.15 && time <= audibleEnd - 0.15,
                ),
              );
              const separations = first
                .map((time) =>
                  Math.min(...second.map((other) => Math.abs(other - time))),
                )
                .filter((difference) => difference <= 0.06);
              if (separations.length < 2)
                transitionError =
                  "Rendered crossfade beat markers did not align";
              else {
                layered.phaseAlignedCrossfades++;
                layered.maxRenderedBeatSeparationMs = Math.max(
                  layered.maxRenderedBeatSeparationMs,
                  Math.max(...separations) * 1000,
                );
              }
              const [phraseA, phraseB] = renderedPhrases.map((markers) =>
                markers.find(
                  (time) => time >= audibleStart && time <= audibleEnd - 0.15,
                ),
              );
              const separation = Math.abs(
                (phraseA ?? -Infinity) - (phraseB ?? Infinity),
              );
              if (separation > 0.06)
                transitionError =
                  "Rendered phrase downbeats did not align during the fade";
              else {
                layered.phraseAlignedCrossfades++;
                layered.maxRenderedPhraseSeparationMs = Math.max(
                  layered.maxRenderedPhraseSeparationMs,
                  separation * 1000,
                );
              }
            }
          }
          if (fade === 0) completed.gapless++;
          else completed.crossfades++;
          if (fade === 2) layered.twoSecondFades++;
          if (fade === 4) layered.fourSecondFades++;
          ordinal++;
          head = { id: String(ordinal), trackId: tracks[(ordinal + 1) % 2].id };
          pending = false;
          overlapPitch = false;
          done();
          queue.seconds = [0, 2, 4][ordinal % 3];
        },
        withKeyLock,
      );
      if (withKeyLock) {
        verifiedRates[to].clear();
        const incoming = engine.channels[to];
        audibleStart = incoming.started + incoming.keyLockDelay;
        audibleEnd = engine.channels[from].endTime;
        const error = phaseErrorAt(audibleStart);
        layered.maxBoundaryPhaseError = Math.max(
          layered.maxBoundaryPhaseError,
          error,
        );
        if (error > 0.003)
          transitionError =
            "Deck beat phases did not match at the handoff boundary";
        const phraseError = phaseErrorAt(audibleStart, 16);
        layered.maxPhrasePhaseError = Math.max(
          layered.maxPhrasePhaseError,
          phraseError,
        );
        if (phraseError > 0.003)
          transitionError =
            "Deck phrase positions did not match at the handoff boundary";
      }
      return to;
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
      await ctx.audioWorklet.addModule(probeUrl);
      engine.setTempo(masterBpm);
      if (!engine.follow("A", true))
        throw Error("Fixture could not enable master following");
      engine.onKeyLockError = (message) => {
        transitionError = message;
      };
      await engine.setKeyLock("A", true);
    }
    await engine.toggle("A");
    await engine.sequenceToggle();
    if (!withKeyLock) await engine.metronomeToggle();
    if (withKeyLock) {
      // Only the first manually started deck needs to prime before the test.
      await new Promise((resolve) => setTimeout(resolve, 400));
      probe = new AudioWorkletNode(ctx, "smallkan-live-set-probe", {
        numberOfInputs: 3,
        numberOfOutputs: 0,
      });
      for (const [index, channel] of Object.values(engine.channels).entries()) {
        channel.cross.connect(probe);
        channel.meter.connect(probe, 0, index + 1);
      }
      probe.port.onmessage = ({ data }) => {
        if (data.phrase) {
          const markers = renderedPhrases[data.phrase.deck];
          markers.push(data.phrase.time);
          if (markers.length > 4) markers.shift();
          return;
        }
        if (data.beat) {
          const beats = renderedBeats[data.beat.deck];
          beats.push(data.beat.time);
          if (beats.length > 16) beats.shift();
          return;
        }
        layered.deckBlocks = data.blocks;
        layered.silentDeckBlocks = data.silentBlocks;
        if (data.final) finishProbe?.();
      };
    }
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
      // Cancel the deck sum and any live clips to isolate Beat Lab.
      invert.gain.value = -1;
      for (const channel of Object.values(engine.channels))
        channel.cross.connect(invert);
      invert.connect(drums);
      engine.bus.connect(drums);
    }
    if (withMidi) midi = prepareLiveMidi(engine, invert);
    queue.arm("A", 0);
    started = previous = ctx.currentTime;
    previousWall = performance.now();
    const deadline = previousWall + (seconds + 10) * 1000;
    let lastBeatLabSignal = started;
    const pitchMeters = Object.values(engine.channels).map((channel) => {
      const pitchMeter = ctx.createAnalyser();
      pitchMeter.fftSize = 4096;
      if (withKeyLock) channel.cross.connect(pitchMeter);
      return pitchMeter;
    });
    const pitchSamples = new Float32Array(4096);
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
      if (withKeyLock) {
        drums.getFloatTimeDomainData(drumSamples);
        if (drumSamples.some((value) => Math.abs(value) > 0.001)) {
          lastBeatLabSignal = clock;
          layered.beatLabProbes++;
          if (engine.channels[active].keyLock) layered.lockedBeatLabProbes++;
        }
        if (!engine.sequence || clock - lastBeatLabSignal > 1)
          throw Error("Beat Lab signal stopped during live set");
        if (
          !engine.channels[active].keyLock ||
          engine.channels[active].followBpm !== masterBpm ||
          layered.silentDeckBlocks
        )
          throw Error(
            "Key lock or tempo following was released, or the deck mix had a silent render block",
          );
        const originalPitch = pitchMeters.map((pitchMeter, index) => {
          pitchMeter.getFloatTimeDomainData(pitchSamples);
          const hz = positiveCrossingFrequency(pitchSamples, ctx.sampleRate);
          return Math.abs(hz / (220 + index * 110) - 1) < 0.03;
        });
        const followingRates = Object.values(engine.channels).map((channel) => {
          const sourceBpm = channel.track && tempoAt(channel.track, channel.at);
          return (
            !!sourceBpm &&
            channel.followBpm === masterBpm &&
            Math.abs(channel.currentRate - masterBpm / sourceBpm) < 1e-6
          );
        });
        for (const [index, id] of (["A", "B"] as const).entries()) {
          // The incoming deck can pass its first tempo change before it takes
          // ownership, so carry its already audible pitch probes forward.
          if (followingRates[index] && originalPitch[index])
            verifiedRates[id].add(engine.channels[id].currentRate);
        }
        if (
          pending &&
          originalPitch.every(Boolean) &&
          followingRates.every(Boolean) &&
          Object.values(engine.channels).every(
            (channel) => channel.keyLockMetrics,
          )
        ) {
          overlapPitch = true;
          layered.overlapPitchProbes++;
        }
        if (pending && clock >= audibleStart && clock < audibleEnd) {
          const error = phaseErrorAt(clock);
          layered.maxOverlapPhaseError = Math.max(
            layered.maxOverlapPhaseError,
            error,
          );
          if (error > 0.02)
            throw Error("Deck beat phases drifted during the crossfade");
          const phraseError = phaseErrorAt(clock, 16);
          layered.maxPhrasePhaseError = Math.max(
            layered.maxPhrasePhaseError,
            phraseError,
          );
          if (phraseError > 0.02)
            throw Error("Deck phrase positions drifted during the crossfade");
        }
      }
      await queue.tick();
      await midi?.tick(clock - started);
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
    if (probe) {
      const flushed = new Promise<void>((resolve) => {
        finishProbe = resolve;
      });
      probe.port.postMessage("report");
      await flushed;
      probe.port.close();
    }
    if (transitionError) throw Error(transitionError);
    midi?.verify(seconds);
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
        layered.lockedGapless !== completed.gapless ||
        layered.lockedCrossfades !== completed.crossfades ||
        layered.followedGapless !== completed.gapless ||
        layered.followedCrossfades !== completed.crossfades ||
        layered.phaseAlignedGapless !== completed.gapless ||
        layered.phaseAlignedCrossfades !== completed.crossfades ||
        layered.phraseAlignedGapless !== completed.gapless ||
        layered.phraseAlignedCrossfades !== completed.crossfades ||
        layered.deckBlocks < ((seconds - 1) * ctx.sampleRate) / 128 ||
        layered.silentDeckBlocks !== 0 ||
        layered.lockedBeatLabProbes === 0 ||
        !layered.twoSecondFades ||
        !layered.fourSecondFades)
    )
      throw Error(
        "Live set did not verify following, key lock and concurrent Beat Lab output",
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
