import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";
export async function verifyKeyLock(page) {
  return page.evaluate(async () => {
    const { registerKeyLock, KeyLockNode } =
      await import("/packages/audio-engine/key-lock.ts");
    const { keyLockDelayFrames } =
      await import("/packages/audio-engine/key-lock-timing.ts");
    const results = [];
    for (const rate of [0.75, 0.8, 1.2, 1.25]) {
      for (const locked of [false, true]) {
        const sr = 48000,
          context = new OfflineAudioContext(2, sr * 4, sr);
        if (locked) await registerKeyLock(context);
        const buffer = context.createBuffer(2, sr * 6, sr);
        for (let c = 0; c < 2; c++) {
          const data = buffer.getChannelData(c),
            frequency = c === 0 ? 440 : 660;
          for (let i = 0; i < data.length; i++)
            data[i] = 0.3 * Math.sin((2 * Math.PI * frequency * i) / sr);
        }
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = rate;
        const key = locked ? new KeyLockNode(context) : null;
        if (key) {
          key.rate.value = rate;
          source.connect(key).connect(context.destination);
        } else source.connect(context.destination);
        source.start();
        const output = await context.startRendering();
        const frequencies = [];
        for (let c = 0; c < 2; c++) {
          const data = output.getChannelData(c);
          const crossings = [];
          for (let i = sr; i < sr * 3; i++)
            if (data[i - 1] < 0 && data[i] >= 0)
              crossings.push(i - data[i] / (data[i] - data[i - 1]));
          const frequency =
            ((crossings.length - 1) * sr) / (crossings.at(-1) - crossings[0]);
          frequencies.push(frequency);
          let silent = 0,
            total = 0;
          for (let i = sr; i < sr * 3; i += 128) {
            let power = 0;
            for (let j = i; j < i + 128; j++) power += data[j] * data[j];
            if (power / 128 < 1e-7) silent++;
            total++;
          }
          if (silent / total > 0.01)
            throw Error(
              "Key-lock steady-state output has excessive silent blocks",
            );
          const expected = (c === 0 ? 440 : 660) * (locked ? 1 : rate);
          if (
            !Number.isFinite(frequency) ||
            Math.abs(frequency - expected) > expected * 0.005
          )
            throw Error(
              "Pitch was not preserved " +
                JSON.stringify({ rate, locked, c, frequency, expected }),
            );
        }
        const firstFrame = output
          .getChannelData(0)
          .findIndex((v) => Math.abs(v) > 1e-5);
        if (locked && Math.abs(firstFrame - keyLockDelayFrames(sr)) >= 128)
          throw Error("Key-lock output did not start at the expected frame");
        if (key) await key.dispose();
        results.push({
          rate,
          locked,
          frequencies,
          firstAudibleMs: (firstFrame / sr) * 1000,
        });
      }
    }
    return results;
  });
}
if (import.meta.url === new URL(process.argv[1], "file:").href) {
  const server = await createServer({
    server: { host: "127.0.0.1", port: 0, watch: null, hmr: false },
  });
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto(server.resolvedUrls.local[0]);
    await page.getByText("Workspace ready", { exact: true }).waitFor();
    const result = await verifyKeyLock(page);
    assert.equal(result.length, 8);
    console.log(
      "PASS · stereo key-lock frequency and steady-state signal",
      JSON.stringify(result),
    );
    await page.getByRole("button", { name: "Play Deck A", exact: true }).click();
    await page.getByRole("button", { name: "Pause Deck A", exact: true }).click();
    const reviewed = await page.evaluate(async () => {
      const { verifyReviewedBlendAudio } = await import("/tests/reviewed-blend-audio.ts");
      return verifyReviewedBlendAudio();
    });
    console.log("PASS · variable-tempo reviewed blend alignment and rendered key lock", JSON.stringify(reviewed));
  } finally {
    await browser?.close();
    await server.close();
  }
}
