import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { exercise } from "./flows.mjs";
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
