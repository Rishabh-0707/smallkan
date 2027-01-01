import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { exercise } from "./flows.mjs";
import { verifyBlendClashes } from "./blend-clash-flow.mjs";
import { verifyCoachDrills, verifyCoachFinal } from "./coach-drill-flow.mjs";
const dir = resolve("dist");
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".wav": "audio/wav",
  ".json": "application/json",
  ".png": "image/png",
};
const server = createServer(async (req, res) => {
  const name = decodeURIComponent(
    new URL(req.url, "http://localhost").pathname,
  );
  const path = resolve(dir, "." + (name === "/" ? "/index.html" : name));
  if (!path.startsWith(dir + sep)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const bytes = await readFile(path);
    res
      .writeHead(200, {
        "Content-Type": mime[extname(path)] ?? "application/octet-stream",
      })
      .end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r, j) => server.once("error", j).listen(0, "127.0.0.1", r));
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const origin = "http://127.0.0.1:" + server.address().port;
  await page.goto(origin + "/practice/catalog.json");
  await page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("smallkan-library", 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("tracks", { keyPath: "id" });
        request.result.createObjectStore("audio");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction("audio", "readwrite");
      tx.objectStore("audio").put(
        new Blob(["original audio"]),
        "migration-sentinel",
      );
      tx.oncomplete = resolve;
      tx.onerror = reject;
    });
    db.close();
  });
  await page.goto(origin);
  await exercise(page);
  const preserved = await page.evaluate(async () => {
    const db = await new Promise((resolve) => {
      const r = indexedDB.open("smallkan-library", 2);
      r.onsuccess = () => resolve(r.result);
    });
    const blob = await new Promise((resolve) => {
      const r = db
        .transaction("audio")
        .objectStore("audio")
        .get("migration-sentinel");
      r.onsuccess = () => resolve(r.result);
    });
    db.close();
    return blob.text();
  });
  if (preserved !== "original audio")
    throw Error("Legacy audio lost during migration");
  console.log(
    "PASS · IndexedDB version-one upgrade preserves original audio blobs",
  );
  const copilotPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await copilotPage.goto(origin);
  await copilotPage.getByText("Workspace ready", { exact: true }).waitFor();
  const copilot = copilotPage.getByRole("complementary", { name: "AI Copilot" });
  await copilotPage.getByRole("button", { name: "Play Deck B", exact: true }).click();
  await copilot.getByRole("combobox", { name: "Mix from" }).getByRole("option", { name: "Auto · Deck B" }).waitFor({ state: "attached" });
  await copilot.getByRole("combobox", { name: "Set direction" }).selectOption("build");
  await copilot.getByRole("button", { name: "Add to queue", exact: true }).click();
  await copilot.getByRole("button", { name: "Queued", exact: true }).waitFor();
  await copilot.getByRole("button", { name: "Load to Deck A", exact: true }).click();
  await copilot.getByRole("button", { name: "Ready on Deck A", exact: true }).waitFor();
  await copilotPage.getByRole("button", { name: "Pause Deck B", exact: true }).waitFor();
  await copilot.getByRole("combobox", { name: "Set direction" }).selectOption("reset");
  await copilot.getByRole("button", { name: "Load beat", exact: true }).click();
  await copilot.getByRole("button", { name: "Open Beat Lab" }).click();
  await copilotPage.getByRole("button", { name: "Clap step 5", pressed: false, exact: true }).waitFor();
  await copilotPage.getByRole("button", { name: "Play pattern", exact: true }).click();
  await copilotPage.getByTitle("Mix Studio", { exact: true }).click();
  await copilot.getByRole("combobox", { name: "Set direction" }).selectOption("build");
  await copilot.getByRole("button", { name: "Queue beat for next bar" }).click();
  await copilotPage.getByRole("status").getByText(/percussion queued for the next bar/).waitFor();
  await copilot.getByRole("button", { name: "Open Beat Lab" }).click();
  await copilotPage.getByRole("button", { name: "Clap step 5", pressed: true, exact: true }).waitFor();
  await copilotPage.getByRole("button", { name: "Stop pattern", exact: true }).waitFor();
  await copilotPage.close();
  console.log("PASS · Copilot follows Deck B, queues and stages a track, and switches a suggested beat on the next bar");
  const coachPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await coachPage.goto(origin);
  await coachPage.getByText("Workspace ready", { exact: true }).waitFor();
  const coach = coachPage.getByRole("region", { name: "DJ Coach" });
  await coach.getByRole("button", { name: "Start guided mix" }).click();
  await coach.getByRole("button", { name: "Set crossfader to A" }).click();
  await coach.getByRole("button", { name: "Start the first deck" }).click();
  await coach.getByRole("button", { name: "Start the incoming deck" }).click();
  await coach.getByRole("button", { name: "Match Deck B to A" }).click();
  await coach.getByText(/The decks are close/).waitFor();
  const rehearsalFader = coachPage.getByLabel("Crossfader", { exact: true });
  await rehearsalFader.press("End");
  await coach.getByText("Mix reviewed", { exact: true }).waitFor();
  await coach.getByText(/Try spreading the handoff over four bars/).waitFor();
  await coach.getByText("Mixes reviewed on this device: 1", { exact: true }).waitFor();
  await coach.getByRole("button", { name: "Practice by ear" }).click();
  await rehearsalFader.press("Home");
  await coach.getByText(/Timing feedback appears after the mix/).waitFor();
  await rehearsalFader.press("End");
  await coach.getByText("Mixes reviewed on this device: 2", { exact: true }).waitFor();
  await coachPage.reload();
  await coach.getByRole("button", { name: "Scores", exact: true }).click();
  await coach.getByText("Mixes reviewed on this device: 2", { exact: true }).waitFor();
  await coach.getByRole("button", { name: "Practice", exact: true }).click();
  await coach.getByRole("button", { name: "Start guided mix" }).waitFor();
  await coachPage.close();
  console.log("PASS · DJ Coach guides real actions, reviews a rushed blend, and preserves rehearsal history.");
  await verifyCoachDrills(browser, origin);
  await verifyCoachFinal(browser, origin);
  const reviewPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await reviewPage.route("**/practice/catalog.json", async (route) => {
    const tracks = await (await route.fetch()).json();
    for (const [index, track] of tracks.slice(0, 2).entries()) {
      track.tempoChanges = Array.from({ length: 10 }, (_, i) => ({
        time: (i + 1) * 5 + index,
        bpm: i % 2 ? 128 - index * 4 : 110 + index * 4,
      }));
    }
    await route.fulfill({ json: tracks });
  });
  await reviewPage.addInitScript(() => {
    window.blendSources = [];
    const create = AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource = function () {
      const source = create.call(this);
      const start = source.start;
      source.start = function (when, offset, ...args) {
        window.blendSources.push({ when, offset });
        return start.call(this, when, offset, ...args);
      };
      return source;
    };
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (destination, ...args) {
      const result = connect.call(this, destination, ...args);
      if (this instanceof GainNode && destination === this.context.destination) {
        const analyser = this.context.createAnalyser();
        connect.call(this, analyser);
        window.blendPreviewPeak = () => {
          const samples = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(samples);
          return samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0);
        };
      }
      return result;
    };
  });
  await reviewPage.goto(origin);
  await reviewPage.getByText("Workspace ready", { exact: true }).waitFor();
  await reviewPage.getByLabel("Experience level").selectOption("Intermediate");
  for (const deck of ["A", "B"]) {
    const lock = reviewPage.getByRole("button", { name: `Key lock Deck ${deck}`, exact: true });
    await lock.click();
    await reviewPage.getByRole("button", { name: `Key lock Deck ${deck}`, exact: true, pressed: true }).waitFor();
  }
  await reviewPage.getByRole("button", { name: "Play Deck A", exact: true }).click();
  await reviewPage.getByRole("button", { name: "Review blend with Deck B", exact: true }).click();
  const review = reviewPage.getByRole("dialog");
  await review.getByText("Mix out · Deck A", { exact: true }).waitFor();
  await review.getByText("Cue in · Deck B", { exact: true }).waitFor();
  await review.getByText(/\d+\.\d–\d+\.\d BPM/).waitFor();
  const readCross = () => reviewPage.getByLabel("Crossfader", { exact: true }).inputValue();
  const initialCross = await readCross();
  await review.getByRole("button", { name: "Preview blend", exact: true }).click();
  await reviewPage.waitForFunction(() => window.blendPreviewPeak?.() > 0.001);
  const previewSources = await reviewPage.evaluate(() => window.blendSources.slice(-2));
  if (previewSources.length !== 2 || Math.abs(previewSources[0].when - previewSources[1].when) > 1e-6)
    throw Error("Preview did not start both excerpts together");
  if (await readCross() !== initialCross) throw Error("Preview moved the live crossfader");
  await reviewPage.locator('button[aria-label="Play Deck B"]').waitFor({ state: "attached" });
  await review.getByRole("button", { name: "Stop preview", exact: true }).click();
  await review.getByRole("button", { name: "Approve and schedule blend", exact: true }).click();
  await reviewPage.getByText(/Blend scheduled · Deck B/).waitFor();
  const approved = await reviewPage.evaluate(() => window.blendSources.at(-1));
  if (approved.offset !== previewSources[1].offset) throw Error("Approval used a different incoming cue than the preview");
  await reviewPage.getByRole("button", { name: "Cancel blend", exact: true }).click();
  await reviewPage.getByRole("button", { name: "Play Deck B", exact: true }).waitFor();
  await reviewPage.getByRole("button", { name: "Pause Deck A", exact: true }).waitFor();
  if (await readCross() !== initialCross) throw Error("Cancelling the queued blend moved the crossfader");
  await reviewPage.close();
  console.log("PASS · Heard the isolated two-track preview, approved its cue and cancelled without changing the live mix");
  await verifyBlendClashes(browser, origin);
  const phrasePage = await browser.newPage();
  const phraseTime = 12 * 60 / 124;
  const sampleRate = 8000;
  const samples = 24 * sampleRate;
  const fixture = Buffer.alloc(44 + samples * 2);
  fixture.write("RIFF", 0);
  fixture.writeUInt32LE(fixture.length - 8, 4);
  fixture.write("WAVEfmt ", 8);
  fixture.writeUInt32LE(16, 16);
  fixture.writeUInt16LE(1, 20);
  fixture.writeUInt16LE(1, 22);
  fixture.writeUInt32LE(sampleRate, 24);
  fixture.writeUInt32LE(sampleRate * 2, 28);
  fixture.writeUInt16LE(2, 32);
  fixture.writeUInt16LE(16, 34);
  fixture.write("data", 36);
  fixture.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) {
    const time = i / sampleRate;
    const level = time < phraseTime ? 2600 : 9500;
    fixture.writeInt16LE(Math.round(level * Math.sin(2 * Math.PI * 190 * time)), 44 + i * 2);
  }
  await phrasePage.route("**/practice/0.wav", (route) =>
    route.fulfill({ contentType: "audio/wav", body: fixture }),
  );
  await phrasePage.goto(origin);
  await phrasePage.getByText("Workspace ready", { exact: true }).waitFor();
  const timing = phrasePage.getByRole("region", { name: "Entry timing", exact: true });
  await timing.getByText("Play Deck A for live timing cues.").waitFor();
  await phrasePage.getByRole("button", { name: "Play Deck A", exact: true }).click();
  const nextEntry = timing.getByRole("group", { name: "Next track entry" });
  await nextEntry.getByText(/Bar 4 · 0:05\.8 · in \d+ beats/).waitFor();
  await nextEntry.getByText(/Detected phrase change\. Source level rises about 11 dB/).waitFor();
  await timing.getByRole("group", { name: "Beat layer entry" }).getByText(/Bar \d/).waitFor();
  const loop = phrasePage.getByRole("button", { name: "Toggle loop Deck A", exact: true });
  await loop.click();
  await timing.getByText("Turn off the deck loop to see upcoming entry cues.").waitFor();
  await loop.click();
  await phrasePage.getByRole("button", { name: "Pause Deck A", exact: true }).click();
  console.log("PASS · Copilot entry cues use decoded audio, show phrase and level evidence, and pause during a loop");
  await phrasePage.getByLabel("Seek to estimated phrase Deck A", { exact: true })
    .selectOption({ label: "0:05" });
  await phrasePage.waitForFunction((expected) => {
    const seek = document.querySelector('[aria-label="Seek Deck A"]');
    return Math.abs(Number(seek.value) - expected) < 0.03;
  }, phraseTime);
  console.log("PASS · decoded phrase marker seeks the deck to the detected boundary");
} finally {
  await browser?.close();
  await new Promise((r) => server.close(r));
}
