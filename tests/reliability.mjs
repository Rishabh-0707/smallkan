import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";
const server = await createServer({ server: { port: 0, host: "127.0.0.1", watch:null, hmr:false } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0]);
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  const result = await page.evaluate(async () => {
    const { WebAudioEngine } = await import("/packages/audio-engine/engine.ts");
    const engine = new WebAudioEngine();
    const track = {
      id: "test",
      title: "Test",
      artist: "",
      genre: "",
      duration: 2,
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
      engine.stopSequence();
      await engine.dispose();
      return {
        closed: engine.ctx.state,
        playing: engine.channels.A.playing,
        sequence: engine.sequence,
      };
    } catch (error) {
      await engine.dispose();
      throw error;
    }
  });
  assert.deepEqual(result, {
    closed: "closed",
    playing: false,
    sequence: false,
  });
  console.log(
    "PASS · 60 seek/rate/pause cycles, clock advance, loop wrapping, concurrent loads, invalid decode preservation, sixteen samples, sequence cleanup and context disposal",
  );
} finally {
  await browser?.close();
  await server.close();
}
