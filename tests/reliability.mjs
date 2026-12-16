import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";
const server = await createServer({
  server: { port: 0, host: "127.0.0.1", watch: null, hmr: false },
});
const soakSeconds = Number(process.env.SMALLKAN_SOAK_SECONDS ?? 300);
if (!Number.isFinite(soakSeconds) || soakSeconds < 10 || soakSeconds > 3600)
  throw Error("SMALLKAN_SOAK_SECONDS must be 10–3600");
let browser;
let deadline;
try {
  await server.listen();
  browser = await chromium.launch();
  deadline = setTimeout(() => void browser.close(), (soakSeconds + 45) * 1000);
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0]);
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  await page.getByLabel("Play Deck A", { exact: true }).click();
  await page.getByLabel("Pause Deck A", { exact: true }).click();
  const result = await page.evaluate(async (soakSeconds) => {
    const { WebAudioEngine } = await import("/packages/audio-engine/engine.ts");
    const engine = new WebAudioEngine();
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
      const { beatAt } = await import("/packages/audio-engine/grid.ts");
      const phaseA = beatAt(engine.channels.A.track, engine.channels.A.at) % 1;
      const phaseB = beatAt(engine.channels.B.track, engine.channels.B.at) % 1;
      const distance = Math.abs(phaseA - phaseB);
      if (Math.min(distance, 1 - distance) > 0.05)
        throw Error("Dynamic-grid phase sync drifted");
      engine.channels.A.setLoop(8);
      engine.channels.B.setLoop(8);
      // Induce observed context interruption and scheduler lateness before the soak.
      await engine.ctx.suspend();
      await new Promise((resolve) => setTimeout(resolve, 100));
      if (engine.diagnostics.contextInterruptions < 1)
        throw Error("Context suspension was not diagnosed");
      await engine.ctx.resume();
      const blockedUntil = performance.now() + 250;
      while (performance.now() < blockedUntil) {
        /* Deliberately delay the JS scheduler. */
      }
      await new Promise((resolve) => setTimeout(resolve, 80));
      if (engine.diagnostics.lateSteps < 1)
        throw Error("Missed sequencer deadline was not diagnosed");
      engine.diagnostics.reset();
      const data = new Float32Array(engine.meter.fftSize);
      const started = engine.ctx.currentTime,
        stop = performance.now() + soakSeconds * 1000;
      let checks = 0,
        signalChecks = 0,
        previous = started;
      while (performance.now() < stop) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        const clock = engine.ctx.currentTime;
        if (clock <= previous) throw Error("Audio clock stalled during soak");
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
        engine.mix((checks % 11) / 10);
        if (checks % 4 === 0) {
          engine.set("A", "low", checks % 8 ? -6 : 0);
          await engine.pad(checks % 16);
        }
        checks++;
      }
      if (signalChecks < checks * 0.9)
        throw Error("Output signal missing during soak");
      const elapsed = engine.ctx.currentTime - started;
      const diagnostics = engine.diagnostics.snapshot();
      if (diagnostics.contextInterruptions || diagnostics.clockStalls)
        throw Error(
          "Unexpected context interruption or clock stall during soak",
        );
      engine.stopSequence();
      await engine.dispose();
      return {
        diagnostics,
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
  }, soakSeconds);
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
  console.log(
    `PASS · transport cycles, loop wrapping, concurrent loads, decode preservation, ${result.elapsed.toFixed(1)}s dual-deck/sequence soak, ${result.signalChecks}/${result.checks} nonzero output checks, ${result.diagnostics.lateSteps} late steps, ${result.diagnostics.clockStalls} clock stalls and disposal`,
  );
} finally {
  clearTimeout(deadline);
  await browser?.close();
  await server.close();
}
