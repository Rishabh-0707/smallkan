import { qualifyPlayback } from "../packages/audio-engine/qualification.mjs";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { build } from "vite";
import { createServer } from "node:http";
import { mkdtemp, readFile, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join, extname, sep } from "node:path";
let latest;
const events = [];
let server;
const liveSet = process.env.SMALLKAN_LIVE_SET === "1";
const withKeyLock = process.env.SMALLKAN_LIVE_SET_KEY_LOCK === "1";
const withMidi = process.env.SMALLKAN_LIVE_SET_MIDI === "1";
if (withMidi && !withKeyLock) throw Error("Live MIDI qualification requires live-set key lock");
if (withKeyLock && !liveSet)
  throw Error("Live-set key lock requires live-set mode");
const silentSink = liveSet && process.env.SMALLKAN_SILENT_SINK === "1";
const physicalOutput = liveSet && process.env.SMALLKAN_PHYSICAL_OUTPUT === "1";
if (silentSink && physicalOutput)
  throw Error("Choose either silent sink or physical output");
const soakSeconds = Number(
  process.env.SMALLKAN_SOAK_SECONDS ?? (liveSet ? 2100 : 1200),
);
const outputDir = process.env.SMALLKAN_REPORT_DIR ?? "test-results";
if (!Number.isFinite(soakSeconds) || soakSeconds < 10 || soakSeconds > 3600)
  throw Error("SMALLKAN_SOAK_SECONDS must be 10–3600");
const bundle = await mkdtemp(join(tmpdir(), "smallkan-soak-"));
let browser;
let deadline;
try {
  await mkdir(outputDir, { recursive: true });
  await Promise.all(
    [
      "reliability.json",
      "reliability-failure.json",
      "reliability-progress.json",
    ].map((name) => rm(join(outputDir, name), { force: true })),
  );
  // Serve an immutable bundle without a development client or live reload.
  await build({
    configFile: false,
    logLevel: "warn",
    base: "./",
    publicDir: false,
    worker: { format: "es" },
    build: {
      outDir: bundle,
      emptyOutDir: true,
      target: "es2022",
      minify: false,
      lib: {
        entry: resolve("tests/reliability-entry.ts"),
        formats: ["es"],
        fileName: () => "engine.js",
      },
    },
  });
  server = createServer(async (req, res) => {
    const name = new URL(req.url, "http://localhost").pathname;
    if (name === "/") {
      res
        .writeHead(200, { "Content-Type": "text/html" })
        .end(
          '<button id="start" disabled>Start reliability test</button><script type="module">import {WebAudioEngine} from "/engine.js";const button=document.querySelector("button");button.disabled=false;button.onclick=async()=>{window.probeEngine=new WebAudioEngine();await window.probeEngine.resumeAudio();button.textContent="Running";};</script>',
        );
      return;
    }
    const file =
      name === "/practice/0.wav"
        ? resolve("public/practice/0.wav")
        : resolve(bundle, "." + name);
    if (name !== "/practice/0.wav" && !file.startsWith(bundle + sep)) {
      res.writeHead(403).end();
      return;
    }
    try {
      res
        .writeHead(200, {
          "Content-Type":
            extname(file) === ".wav" ? "audio/wav" : "text/javascript",
        })
        .end(await readFile(file));
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((r, j) =>
    server.once("error", j).listen(0, "127.0.0.1", r),
  );
  browser = await chromium.launch({
    ignoreDefaultArgs: physicalOutput ? ["--mute-audio"] : [],
  });
  deadline = setTimeout(() => void browser.close(), (soakSeconds + 45) * 1000);
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:" + server.address().port);
  page.on("framenavigated", (frame) =>
    events.push({ type: "navigation", url: frame.url() }),
  );
  page.on("crash", () => events.push({ type: "crash" }));
  await page.exposeFunction("reportReliability", async (report) => {
    latest = report;
    await writeFile(
      join(outputDir, "reliability-progress.json"),
      JSON.stringify(report, null, 2),
    );
    console.log(
      `PROGRESS · ${report.elapsed.toFixed(1)}s · ${report.signalChecks}/${report.checks} nonzero output checks`,
    );
  });
  await page
    .getByRole("button", { name: "Start reliability test", exact: true })
    .click();
  await page.getByRole("button", { name: "Running", exact: true }).waitFor();
  if (physicalOutput) {
    // The probes are upstream of this low-level physical monitor send.
    await page.evaluate(() => {
      const { ctx, master } = window.probeEngine;
      master.gain.setValueAtTime(0.04, ctx.currentTime);
    });
  }
  if (silentSink) {
    await page.evaluate(async () => {
      const { ctx } = window.probeEngine;
      await ctx.setSinkId({ type: "none" });
      if (ctx.sinkId.type !== "none")
        throw Error("Silent sink was not selected");
    });
  }
  const exerciseBaseline = async (soakSeconds) => {
    const engine = window.probeEngine;
    const track = {
      id: "test",
      title: "Test",
      artist: "",
      genre: "",
      duration: 61,
      tempoChanges: [
        { time: 2, bpm: 100 },
        { time: 6, bpm: 140 },
      ],
      bpm: 120,
      key: null,
      firstBeat: 0.125,
      status: "Manual",
      source: "practice",
    };
    const bytes = await (await fetch("/practice/0.wav")).arrayBuffer();
    try {
      await engine.load("A", track, async () => bytes.slice(0));
      await engine.toggle("A");
      const start = engine.channels.A.at;
      await new Promise((r) => setTimeout(r, 120));
      if (engine.channels.A.at <= start)
        throw Error("Audio clock did not advance");
      for (let i = 0; i < 60; i++) {
        engine.seek("A", (i % 8) + 0.125);
        engine.set("A", "rate", i % 2 ? 0.9 : 1.1);
        await engine.toggle("A");
        await engine.toggle("A");
        if (
          !Number.isFinite(engine.channels.A.at) ||
          !engine.channels.A.playing
        )
          throw Error("Transport lost state");
      }
      engine.channels.A.setLoop(4);
      const region = engine.channels.A.loop;
      await new Promise((r) => setTimeout(r, 2200));
      const at = engine.channels.A.at;
      if (at < region.start || at >= region.end)
        throw Error("Loop cursor escaped region");
      let release;
      const slow = new Promise((r) => {
        release = r;
      });
      const old = engine.load("A", { ...track, id: "old" }, async () => {
        await slow;
        return bytes.slice(0);
      });
      await engine.load("A", { ...track, id: "new" }, async () =>
        bytes.slice(0),
      );
      release();
      if (await old) throw Error("Stale load won");
      if (engine.channels.A.track.id !== "new") throw Error("New load lost");
      try {
        await engine.load("A", track, async () => new ArrayBuffer(12));
      } catch {
        /* Expected invalid decode. */
      }
      if (engine.channels.A.track.id !== "new")
        throw Error("Failed load discarded previous track");
      // Cancellation must not install a decoded automatic load after takeover.
      if (
        await engine.load(
          "A",
          { ...track, id: "cancelled-auto" },
          async () => bytes.slice(0),
          () => false,
        )
      )
        throw Error("Cancelled automatic load installed");
      if (engine.channels.A.track.id !== "new")
        throw Error("Cancelled automatic load replaced manual track");
      // Real short sources emit natural endings; pause emits none.
      engine.channels.A.pause();
      const { QueueProgression } = await import("/engine.js");
      const entries = [
        { id: "q1", trackId: "q1" },
        { id: "q2", trackId: "q2" },
      ];
      let starts = 0;
      const installShort = (id) => {
        const b = engine.ctx.createBuffer(
          1,
          Math.floor(engine.ctx.sampleRate * 0.15),
          engine.ctx.sampleRate,
        );
        b.getChannelData(0).fill(0.1);
        engine.channels.A.install({ ...track, id, duration: 0.15 }, b);
      };
      const queue = new QueueProgression({
        next: async () => entries[0],
        load: async (_id, item, current) => {
          if (!current()) return false;
          installShort(item.trackId);
          return true;
        },
        consume: async (id) => {
          if (entries[0]?.id !== id) return false;
          entries.shift();
          return true;
        },
        play: async (id, current) => {
          await engine.toggle(id, current);
          starts++;
        },
        changed: () => {},
        notice: () => {},
      });
      engine.onTransportEnd = (id) => void queue.ended(id);
      queue.arm("A");
      installShort("initial");
      await engine.toggle("A");
      await engine.toggle("A");
      await new Promise((r) => setTimeout(r, 200));
      if (entries.length !== 2) throw Error("Pause advanced the queue");
      await engine.toggle("A");
      const limit = performance.now() + 4000;
      while (queue.deck && performance.now() < limit)
        await new Promise((r) => setTimeout(r, 25));
      if (
        entries.length ||
        starts !== 2 ||
        queue.deck !== null ||
        engine.channels.A.playing
      )
        throw Error("Natural-end automatic queue progression failed");
      engine.onTransportEnd = () => {};
      // Exercise actual graph handoffs with constant nonzero fixtures at a shared boundary.
      for (const fade of [0, 0.2]) {
        engine.channels.A.pause();
        engine.channels.B.pause();
        const fixture = engine.ctx.createBuffer(
          1,
          engine.ctx.sampleRate * 0.6,
          engine.ctx.sampleRate,
        );
        for (let i = 0; i < fixture.length; i++)
          fixture.getChannelData(0)[i] =
            0.2 * Math.sin((2 * Math.PI * 220 * i) / engine.ctx.sampleRate);
        engine.channels.A.install(
          { ...track, id: "handoff-a", duration: 0.6, tempoChanges: [] },
          fixture,
        );
        engine.mix(0);
        await engine.toggle("A");
        let finished = false;
        engine.scheduleHandoff(
          "A",
          { ...track, id: "handoff-b", duration: 0.6, tempoChanges: [] },
          fixture,
          fade,
          () => (finished = true),
        );
        const begin = engine.ctx.currentTime,
          probe = new Float32Array(engine.meter.fftSize);
        let probes = 0;
        while (engine.ctx.currentTime - begin < 0.7) {
          await new Promise((r) => setTimeout(r, 10));
          if (engine.ctx.currentTime - begin > 0.4) {
            engine.meter.getFloatTimeDomainData(probe);
            if (!probe.some((v) => Math.abs(v) > 0.001))
              throw Error("Silent scheduled handoff");
            probes++;
          }
        }
        if (!finished || probes < 10 || !engine.channels.B.playing)
          throw Error("Scheduled handoff did not complete");
        engine.channels.B.pause();
      }
      engine.channels.A.pause();
      engine.channels.B.pause();
      const overlap = engine.ctx.createBuffer(
        1,
        engine.ctx.sampleRate * 0.5,
        engine.ctx.sampleRate,
      );
      engine.channels.A.install(
        { ...track, id: "overlap-a", duration: 0.5 },
        overlap,
      );
      await engine.toggle("A");
      engine.scheduleHandoff(
        "A",
        { ...track, id: "overlap-b" },
        overlap,
        0.25,
        () => {
          throw Error("Cancelled overlap completed");
        },
      );
      await new Promise((r) => setTimeout(r, 350));
      engine.cancelHandoff();
      if (!engine.channels.B.playing)
        throw Error("Manual overlap takeover discarded incoming playback");
      engine.channels.A.pause();
      engine.channels.B.pause();
      engine.channels.A.install(
        { ...track, id: "cancel-a", duration: 1 },
        engine.ctx.createBuffer(
          1,
          engine.ctx.sampleRate,
          engine.ctx.sampleRate,
        ),
      );
      await engine.toggle("A");
      engine.scheduleHandoff(
        "A",
        { ...track, id: "cancel-b" },
        engine.channels.A.buffer,
        0,
        () => {},
      );
      engine.cancelHandoff();
      if (engine.channels.B.playing)
        throw Error("Cancelled future handoff remained scheduled");
      engine.channels.A.pause();

      await engine.setKeyLock("A", true);
      if (!engine.follow("A", true)) throw Error("Unable to follow during preroll test");
      await engine.toggle("A");
      const lockedEnd = engine.channels.A.endTime;
      const incoming = engine.channels.B;
      const previousTrack = incoming.track;
      let rejectedFollowing = false;
      try {
        engine.scheduleHandoff("A", { ...track, bpm: null }, engine.channels.A.buffer, 0, () => {});
      } catch (error) {
        rejectedFollowing = error.message.includes("following range");
      }
      if (!rejectedFollowing || incoming.track !== previousTrack || incoming.playing)
        throw Error("Unsupported queued tempo map disturbed the destination deck");
      engine.scheduleHandoff(
        "A",
        { ...track, id: "cancel-locked-b" },
        engine.channels.A.buffer,
        0,
        () => { throw Error("Cancelled locked handoff completed"); },
      );
      if (!incoming.keyLock || incoming.followBpm !== engine.tempo ||
          Math.abs(incoming.started + incoming.keyLockDelay - lockedEnd) > 1e-6)
        throw Error("Incoming key lock did not prime ahead of the boundary");
      while (engine.ctx.currentTime < incoming.started)
        await new Promise((r) => setTimeout(r, 10));
      engine.cancelHandoff();
      if (incoming.playing || incoming.keyLock || incoming.followBpm !== null || incoming.at !== 0)
        throw Error("Cancelled locked preroll did not restore the idle deck");
      engine.channels.A.pause();
      engine.follow("A", false);
      await engine.setKeyLock("A", false);

      await engine.load("A", { ...track, id: "new" }, async () =>
        bytes.slice(0),
      );
      for (let voice = 0; voice < 16; voice++) await engine.pad(voice);
      await engine.sequenceToggle();
      await new Promise((r) => setTimeout(r, 150));
      await engine.load("B", { ...track, id: "soak-b" }, async () =>
        bytes.slice(0),
      );
      await engine.toggle("A");
      await engine.toggle("B");
      engine.seek("A", 1.5);
      engine.seek("B", 2.5);
      if (!engine.sync("B"))
        throw Error("Dynamic-grid sync rejected a valid rate");
      const { beatAt } = await import("/engine.js");
      const phaseA =
        beatAt(engine.channels.A.track, engine.channels.A.at) % 1;
      const phaseB =
        beatAt(engine.channels.B.track, engine.channels.B.at) % 1;
      const distance = Math.abs(phaseA - phaseB);
      if (Math.min(distance, 1 - distance) > 0.05)
        throw Error("Dynamic-grid phase sync drifted");
      engine.channels.A.setLoop(8);
      engine.channels.B.setLoop(8);
      // Simulate a frozen reading while exercising the real context restart.
      const { ctx } = engine;
      const frozenClock = ctx.currentTime;
      const suspend = ctx.suspend;
      const deckSourceBeforeRecovery = engine.channels.A.source;
      let restarts = 0;
      Object.defineProperty(ctx, "currentTime", {
        configurable: true,
        get: () => frozenClock,
      });
      ctx.suspend = async () => {
        restarts++;
        delete ctx.currentTime;
        await suspend.call(ctx);
      };
      try {
        const recoveryDeadline = performance.now() + 2500;
        const recovered = () =>
          engine.diagnostics.events.some(
            (event) => event.detail === "Audio clock resumed after automatic recovery",
          );
        while (
          !recovered() && performance.now() < recoveryDeadline
        ) {
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
        if (
          restarts !== 1 || engine.channels.A.source !== deckSourceBeforeRecovery
        )
          throw Error("Frozen-clock recovery did not preserve the playing source");
        if (!recovered())
          throw Error("Automatic recovery did not confirm clock progress");
      } finally {
        delete ctx.currentTime;
        ctx.suspend = suspend;
      }
      // Induce observed context interruption and scheduler lateness before the soak.
      await engine.ctx.suspend();
      await new Promise((resolve) => setTimeout(resolve, 100));
      if (engine.diagnostics.contextInterruptions < 1)
        throw Error("Context suspension was not diagnosed");
      const beforeResume = engine.channels.A.track.id;
      await engine.resumeAudio();
      if (
        engine.channels.A.track.id !== beforeResume ||
        !engine.channels.A.playing
      )
        throw Error("Resume discarded transport");
      // Exceed both the 200 ms look-ahead and a full step interval.
      const blockedUntil = performance.now() + 750;
      while (performance.now() < blockedUntil) {
        /* Deliberately delay the JS scheduler. */
      }
      await new Promise((resolve) => setTimeout(resolve, 80));
      if (engine.diagnostics.lateSteps < 1)
        throw Error("Missed sequencer deadline was not diagnosed");
      engine.diagnostics.reset();
      engine.setPattern({ ...engine.pattern, steps: 64, swing: 0.33 });
      await engine.metronomeToggle();
      engine.setPattern({
        ...engine.pattern,
        microtiming: Array.from({ length: 16 }, (_, v) =>
          v % 2 ? 0.03 : 0.015,
        ),
      });
      engine.setPadRecording(true);
      await engine.pad(15);
      engine.setPadRecording(false);
      if (!engine.pattern.rows[15].some(Boolean))
        throw Error("Quantized recording failed before sustained playback");
      engine.setTempo(120);
      await engine.setKeyLock("A", true);
      await engine.setKeyLock("B", true);
      if (!engine.follow("A", true) || !engine.follow("B", true))
        throw Error("Continuous following was rejected");
      // Record actual rate-automation rewrites while a buffered plan is fresh.
      const rateParam = engine.channels.A.source.playbackRate;
      const cancelRate = rateParam.cancelScheduledValues;
      let rewrites = 0;
      rateParam.cancelScheduledValues = (time) => {
        rewrites++;
        return cancelRate.call(rateParam, time);
      };
      try {
        for (let i = 0; i < 16; i++) engine.channels.A.scheduleFollowing();
        if (rewrites !== 0)
          throw Error("Reused follower plan rewrote native automation");
        engine.setTempo(121);
        if (rewrites !== 1)
          throw Error(
            "Tempo change did not immediately replace follower automation",
          );
        engine.setTempo(120);
      } finally {
        rateParam.cancelScheduledValues = cancelRate;
      }
      // Render a known changing-tempo pulse train through the same rate planner.
      const { followPlan } = await import("/engine.js");
      const offline = new OfflineAudioContext(1, 48000 * 5, 48000);
      const pulse = offline.createBuffer(1, 48000 * 6, 48000);
      for (const when of [0, 0.5, 1, 1.5, 2, 2.6, 3.2, 3.8, 4.4, 5, 5.6]) {
        const start = Math.round(when * 48000);
        pulse.getChannelData(0).fill(1, start, start + 10);
      }
      const pulseTrack = {
        ...track,
        firstBeat: 0,
        tempoChanges: [{ time: 2, bpm: 100 }],
      };
      const source = offline.createBufferSource();
      source.buffer = pulse;
      source.connect(offline.destination);
      for (const point of followPlan(pulseTrack, 0, 0, 120, 6, null, 6))
        source.playbackRate.setValueAtTime(point.rate, point.time);
      source.start();
      const rendered = (await offline.startRendering()).getChannelData(0);
      const onsets = [];
      for (let i = 0; i < rendered.length; i++)
        if (rendered[i] > 0.5 && (i === 0 || rendered[i - 1] <= 0.5))
          onsets.push(i / 48000);
      if (
        onsets.length !== 10 ||
        onsets.some((t, i) => Math.abs(t - i * 0.5) > 0.001)
      )
        throw Error("Rendered following pulses drift from master beats");

      await new Promise((resolve) => setTimeout(resolve, 800));
      const keyStart = Object.values(engine.channels).map(
        (c) => c.keyLockMetrics,
      );
      if (keyStart.some((s) => !s))
        throw Error("Key-lock processor did not report metrics");
      const data = new Float32Array(engine.meter.fftSize);
      const started = engine.ctx.currentTime,
        stop = performance.now() + soakSeconds * 1000;
      let checks = 0,
        signalChecks = 0,
        previous = started;
      while (performance.now() < stop) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        const clock = engine.ctx.currentTime;
        if (clock <= previous) {
          await window.reportReliability({
            phase: "clock-stall",
            elapsed: clock - started,
            previous,
            clock,
            contextState: engine.ctx.state,
            checks,
            signalChecks,
            diagnostics: engine.diagnostics.snapshot(),
            keyMetrics: Object.values(engine.channels).map(
              (c) => c.keyLockMetrics,
            ),
          });
          throw Error("Audio clock stalled during soak");
        }
        previous = clock;
        for (const channel of Object.values(engine.channels)) {
          if (
            !channel.playing ||
            channel.at < channel.loop.start ||
            channel.at >= channel.loop.end
          )
            throw Error("Deck stopped or escaped its loop");
        }
        engine.meter.getFloatTimeDomainData(data);
        if (data.some((value) => Math.abs(value) > 0.0001)) signalChecks++;
        const beatA = beatAt(engine.channels.A.track, engine.channels.A.at);
        const beatB = beatAt(engine.channels.B.track, engine.channels.B.at);
        const phase = Math.abs((((beatA - beatB) % 1) + 1) % 1);
        if (Math.min(phase, 1 - phase) > 0.06)
          throw Error(
            "Following decks lost beat phase " +
              JSON.stringify({
                checks,
                phase,
                beatA,
                beatB,
                diagnostics: engine.diagnostics.snapshot(),
              }),
          );
        engine.mix((checks % 11) / 10);
        if (checks && checks % 240 === 0)
          engine.setTempo(engine.tempo === 120 ? 122 : 120);
        if (checks % 4 === 0) {
          engine.set("A", "low", checks % 8 ? -6 : 0);
          await engine.pad(checks % 16);
        }
        checks++;
        if (checks % 240 === 0)
          await window.reportReliability({
            elapsed: clock - started,
            checks,
            signalChecks,
            diagnostics: engine.diagnostics.snapshot(),
          });
      }
      if (signalChecks < checks * 0.9)
        throw Error("Output signal missing during soak");
      const elapsed = engine.ctx.currentTime - started;
      const diagnostics = engine.diagnostics.snapshot();
      const keyEnd = Object.values(engine.channels).map(
        (c) => c.keyLockMetrics,
      );
      const keyShortBlocks = keyEnd.map(
        (m, i) => m.shortBlocks - keyStart[i].shortBlocks,
      );
      const keyBlocks = keyEnd.map((m, i) => m.blocks - keyStart[i].blocks);
      await window.reportReliability({
        phase: "interval-complete",
        elapsed,
        checks,
        signalChecks,
        diagnostics,
        keyShortBlocks,
        keyBlocks,
      });
      if (
        keyEnd.some(
          (m, i) => !m || !engine.channels[i === 0 ? "A" : "B"].keyLock,
        )
      )
        throw Error("Key lock stopped during soak");
      if (
        keyShortBlocks.some(
          (count, i) => count / Math.max(1, keyBlocks[i]) > 0.01,
        )
      )
        throw Error(
          "Key-lock processing had excessive short blocks " +
            JSON.stringify({ keyShortBlocks, keyBlocks }),
        );
      if (diagnostics.contextInterruptions || diagnostics.clockStalls)
        throw Error(
          "Unexpected context interruption or clock stall during soak",
        );
      engine.seek("A", engine.channels.A.buffer.duration);
      await engine.toggle("A");
      if (engine.channels.A.at > 1)
        throw Error(
          "Ended following deck did not restart near its first beat",
        );
      const oldTempo = engine.tempo;
      let rejected = false;
      try {
        engine.setTempo(200);
      } catch {
        rejected = true;
      }
      if (!rejected || engine.tempo !== oldTempo)
        throw Error("Unsupported master change was not atomic");
      let released = "";
      engine.onFollowError = (reason) => {
        released = reason;
      };
      engine.channels.B.track = {
        ...engine.channels.B.track,
        tempoChanges: [{ time: 2, bpm: 185 }],
      };
      await new Promise((resolve) => setTimeout(resolve, 60));
      if (engine.channels.B.followBpm !== null || !released)
        throw Error("Edited map did not safely release following");
      engine.set("A", "rate", 1);
      if (engine.channels.A.followBpm !== null)
        throw Error("Manual rate did not release following");
      if (!engine.channels.A.keyLock) await engine.setKeyLock("A", true);
      let processorFailure = "";
      engine.onKeyLockError = (reason) => {
        processorFailure = reason;
      };
      engine.channels.A.keyNode.dispatchEvent(new Event("processorerror"));
      if (
        engine.channels.A.keyLock ||
        !processorFailure ||
        !engine.channels.A.playing
      )
        throw Error(
          "Processor failure did not restore direct playback " +
            JSON.stringify({
              keyLock: engine.channels.A.keyLock,
              playing: engine.channels.A.playing,
              processorFailure,
              handler: typeof engine.channels.A.keyNode?.onprocessorerror,
            }),
        );
      await engine.setKeyLock("A", false);
      if (engine.channels.A.keyLock) throw Error("Key lock did not disable");
      engine.stopSequence();
      await engine.dispose();
      if (engine.metronome)
        throw Error("Metronome remained active after disposal");
      return {
        diagnostics,
        keyShortBlocks,
        keyBlocks,
        checks,
        signalChecks,
        elapsed,
        closed: engine.ctx.state,
        playing: engine.channels.A.playing,
        sequence: engine.sequence,
      };
    } catch (error) {
      await engine.dispose();
      throw error;
    }
  };
  const exerciseSet = async ({ soakSeconds, withKeyLock, withMidi }) => {
    const { exerciseLiveSet } = await import("/engine.js");
    const engine = window.probeEngine;
    return exerciseLiveSet(
      engine,
      soakSeconds,
      window.reportReliability,
      withKeyLock,
      withMidi,
    );
  };
  const result = liveSet
    ? await page.evaluate(exerciseSet, { soakSeconds, withKeyLock, withMidi })
    : await page.evaluate(exerciseBaseline, soakSeconds);
  assert(result.checks >= soakSeconds * 2);
  assert(result.signalChecks >= result.checks * 0.9);
  assert(result.elapsed >= soakSeconds * 0.9);
  assert.deepEqual(
    {
      closed: result.closed,
      playing: result.playing,
      sequence: result.sequence,
    },
    {
      closed: "closed",
      playing: false,
      sequence: false,
    },
  );
  latest = result;
  await writeFile(
    join(outputDir, "reliability.json"),
    JSON.stringify(result, null, 2),
  );
  if (soakSeconds >= 1200)
    assert.deepEqual(
      qualifyPlayback(result),
      [],
      "Full-duration clean playback qualification failed",
    );
  if (liveSet) {
    assert(result.elapsed >= soakSeconds);
    if (silentSink) assert.equal(result.sink, "none");
    if (physicalOutput) {
      assert.equal(result.sink, "system");
      assert(result.outputTimestamp.performanceTime > 0);
    }
    console.log(
      `PASS · ${result.elapsed.toFixed(1)}s live set, ${result.gapless} gapless handoffs, ${result.crossfades} crossfades and ${result.signalChecks}/${result.checks} nonzero deck-mix probes`,
    );
    if (withKeyLock)
      console.log(
        `PASS · ${result.phraseAlignedGapless} phrase-aligned gapless handoffs and ${result.phraseAlignedCrossfades} phrase-aligned crossfades with following and key lock, ${result.mappedRateChanges} verified rate changes, ${result.silentDeckBlocks}/${result.deckBlocks} silent deck render blocks, ${result.keyLockPasses} changed-rate pitch checks, ${result.keyLockBlocks} worklet blocks (${result.keyLockShortBlocks} short), and ${result.lockedBeatLabProbes} Beat Lab probes during key lock`,
      );
    if (withMidi) console.log(`PASS · MIDI live clips and scene switches ${JSON.stringify(result.midi)}`);
  } else
    console.log(
      `PASS · natural-end queue progression, cancellation guards, transport cycles, loop wrapping, concurrent loads, decode preservation, ${result.elapsed.toFixed(1)}s dual-deck/sequence soak, ${result.signalChecks}/${result.checks} nonzero output checks, ${result.diagnostics.lateSteps} late steps, ${result.diagnostics.clockStalls} clock stalls, ${result.diagnostics.followDeadlines} follower deadline misses, rendered pulse timing, key-lock processing ${JSON.stringify({ shortBlocks: result.keyShortBlocks, blocks: result.keyBlocks })}, and disposal`,
    );
} catch (error) {
  await mkdir(outputDir, { recursive: true });
  await writeFile(
    join(outputDir, "reliability-failure.json"),
    JSON.stringify(
      {
        requestedSeconds: soakSeconds,
        latest,
        events,
        error: error instanceof Error ? error.message : String(error),
      },
      null,
      2,
    ),
  );
  console.error(
    "Reliability failure context",
    JSON.stringify({ latest, events }),
  );
  throw error;
} finally {
  clearTimeout(deadline);
  await browser?.close();
  if (server) await new Promise((resolve) => server.close(resolve));
  await rm(bundle, { recursive: true, force: true });
}
