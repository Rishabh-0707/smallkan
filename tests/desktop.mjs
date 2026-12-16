import { _electron as electron } from "playwright";
import { mkdtemp, mkdir, rm, writeFile, chmod } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { exercise } from "./flows.mjs";
const profile = await mkdtemp(join(tmpdir(), "smallkan-test-"));
let desktop;
try {
  desktop = await electron.launch({
    args: [".", "--user-data-dir=" + profile],
    timeout: 60000,
  });
  const page = await desktop.firstWindow();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  assert(
    await page.evaluate(
      () =>
        typeof window.localMusic?.list === "function" &&
        typeof window.require === "undefined",
    ),
  );
  await mkdir("test-results", { recursive: true });
  await page.screenshot({ path: "test-results/desktop.png", fullPage: true });
  const exportFile = join(profile, "master.webm");
  await desktop.evaluate(({ dialog }, file) => {
    dialog.showSaveDialog = async () => ({ filePath: file, canceled: false });
  }, exportFile);
  await exercise(page, exportFile);
  await recoveryChecks(desktop, page);
  await cancellationChecks(desktop, page, profile);
  await dynamicGridChecks(page);
  await detectionChecks(page, profile);
  await keyLockChecks(page);
  console.log(
    "PASS · Electron renderer isolation, SQLite/FTS library, Python subprocess BPM/key results",
  );
} finally {
  await desktop?.close();
  await rm(profile, { recursive: true, force: true });
}

async function recoveryChecks(desktop, page) {
  await page.getByTitle("Music Library", { exact: true }).click();
  const row = page.locator("tbody tr").filter({ hasText: "Local artist" });
  await row.getByTitle("Edit 0 metadata").click();
  await page.getByLabel("First downbeat in seconds").fill("0.125");
  await page.getByRole("button", { name: "Save correction" }).click();

  const python = await desktop.evaluate(() => process.env.SMALLKAN_PYTHON);
  await desktop.evaluate(() => {
    process.env.SMALLKAN_PYTHON = "/missing-smallkan-python";
  });
  await row.getByTitle("Edit 0 metadata").click();
  await page.getByRole("button", { name: "Retry analysis" }).click();
  await waitForJob(page, "FAILED", 4);
  const failed = await page.evaluate(
    async () => (await window.localMusic.list("0"))[0],
  );
  assert.equal(failed.job.attempts, 4, JSON.stringify(failed.job));
  await page.getByRole("button", { name: "Retry analysis" }).click();
  await waitForJob(page, "RETRY_WAIT");
  await desktop.evaluate((_electron, python) => {
    if (python) process.env.SMALLKAN_PYTHON = python;
    else delete process.env.SMALLKAN_PYTHON;
  }, python);
  await waitForJob(page, "COMPLETED");
  const corrected = await page.evaluate(
    async () => (await window.localMusic.list("0"))[0],
  );
  assert.equal(corrected.firstBeat, 0.125);
  assert.equal(corrected.status, "Manual");
  assert(corrected.job.attempts >= 3);
  await page.evaluate(async () => {
    const t = (await window.localMusic.list("0"))[0];
    await window.localMusic.update({
      ...t,
      job: { ...t.job, state: "RUNNING" },
    });
  });
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  const recovered = await page.evaluate(
    async () => (await window.localMusic.list("0"))[0],
  );
  assert.equal(recovered.job.state, "FAILED");
  assert.match(recovered.job.error, /interrupted/);
  assert.equal(recovered.firstBeat, 0.125);
  await page.getByLabel("Play Deck A", { exact: true }).click();
  await page.getByLabel("Pause Deck A", { exact: true }).waitFor();
  console.log(
    "PASS · saved beatgrid, failed analysis retry, preserved manual correction, interrupted job recovery and playback after recovery",
  );
}

async function cancellationChecks(desktop, page, profile) {
  const python = await desktop.evaluate(() => process.env.SMALLKAN_PYTHON);
  // A process that reads the PCM and then waits makes cancellation observable.
  const slow = join(profile, "slow-analysis");
  await writeFile(
    slow,
    "#!/usr/bin/env python3\nimport sys,time\nsys.stdin.buffer.read()\ntime.sleep(30)\n",
  );
  await chmod(slow, 0o755);
  try {
    await desktop.evaluate((_electron, slow) => {
      process.env.SMALLKAN_PYTHON = slow;
    }, slow);
    await page.getByTitle("Music Library", { exact: true }).click();
    await page
      .locator("tbody tr")
      .filter({ hasText: "Local artist" })
      .getByTitle("Edit 0 metadata")
      .click();
    await page.getByRole("button", { name: "Retry analysis" }).click();
    await page.getByRole("button", { name: "Cancel analysis" }).waitFor();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: "Cancel analysis" }).click();
    await waitForJob(page, "CANCELLED");
    await page.getByTitle("Close dialog").click();
    await page.getByTitle("Mix Studio", { exact: true }).click();
    await page.getByLabel("Pause Deck A", { exact: true }).waitFor();
    await page.getByTitle("Music Library", { exact: true }).click();
    await page
      .locator("tbody tr")
      .filter({ hasText: "Local artist" })
      .getByTitle("Edit 0 metadata")
      .click();
    // Exercise the guarded native IPC directly while its worker is active.
    await page.evaluate(() => {
      window.cancelTestSettled = false;
      window.cancelTestResult = window.localMusic
        .analyze(new Uint8Array(4400), "11111111-1111-1111-1111-111111111111")
        .then(
          () => {
            window.cancelTestSettled = true;
            return "completed";
          },
          () => {
            window.cancelTestSettled = true;
            return "cancelled";
          },
        );
    });
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => window.cancelTestSettled), false);
    await page.evaluate(() =>
      window.localMusic.cancelAnalysis("11111111-1111-1111-1111-111111111111"),
    );
    assert.equal(
      await page.evaluate(() => window.cancelTestResult),
      "cancelled",
    );
  } finally {
    await desktop.evaluate((_electron, python) => {
      if (python) process.env.SMALLKAN_PYTHON = python;
      else delete process.env.SMALLKAN_PYTHON;
    }, python);
  }
  await page.getByRole("button", { name: "Retry analysis" }).click();
  await waitForJob(page, "COMPLETED");
  assert.equal(
    await page.evaluate(
      async () => (await window.localMusic.list("0"))[0].firstBeat,
    ),
    0.125,
  );
  console.log(
    "PASS · three-attempt failure cap, automatic retry recovery, active process cancellation, cancelled job restart and uninterrupted deck playback",
  );
}

async function waitForJob(page, state, minimumAttempts = 0) {
  const deadline = Date.now() + 60000;
  let track;
  while (Date.now() < deadline) {
    track = await page.evaluate(
      async () => (await window.localMusic.list("0"))[0],
    );
    if (track?.job?.state === state && track.job.attempts >= minimumAttempts)
      return track;
    await page.waitForTimeout(100);
  }
  throw Error(
    "Analysis did not reach " + state + ": " + JSON.stringify(track?.job),
  );
}

async function dynamicGridChecks(page) {
  await page.getByTitle("Close dialog").click();
  await page.getByTitle("Music Library", { exact: true }).click();
  const row = page.locator("tbody tr").filter({ hasText: "Local artist" });
  await row.getByTitle("Edit 0 metadata").click();
  await page
    .getByRole("button", { name: "Add tempo change", exact: true })
    .click();
  await page.getByLabel("Change 1 time", { exact: true }).fill("5");
  await page.getByLabel("Change 1 BPM", { exact: true }).fill("100");
  await page.getByRole("button", { name: "Save correction" }).click();
  const saved = await page.evaluate(
    async () => (await window.localMusic.list("0"))[0],
  );
  assert.deepEqual(saved.tempoChanges, [{ time: 5, bpm: 100 }]);
  await assert.rejects(
    () =>
      page.evaluate(async () => {
        const t = (await window.localMusic.list("0"))[0];
        await window.localMusic.update({
          ...t,
          tempoChanges: [{ time: 0, bpm: 100 }],
        });
      }),
    /Invalid tempo change/,
  );
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  assert.deepEqual(
    await page.evaluate(
      async () => (await window.localMusic.list("0"))[0].tempoChanges,
    ),
    [{ time: 5, bpm: 100 }],
  );
  await page.getByTitle("Studio settings", { exact: true }).click();
  await page
    .getByRole("region", { name: "Audio interruption diagnostics" })
    .waitFor();
  await page.getByRole("button", { name: "Reset diagnostics" }).click();
  await page.getByTitle("Close dialog").click();
  await page.getByLabel("Experience level").selectOption("Intermediate");
  await page.getByLabel("Follow master Deck A").click();
  assert.equal(
    await page.getByLabel("Follow master Deck A").getAttribute("aria-pressed"),
    "true",
  );
  const rate = page.getByLabel("Tempo Deck A", { exact: true });
  await rate.focus();
  await rate.press("ArrowRight");
  assert.equal(
    await page.getByLabel("Follow master Deck A").getAttribute("aria-pressed"),
    "false",
  );
  console.log(
    "PASS · continuous following UI and manual takeover; dynamic tempo editor, SQLite persistence, native grid validation, reload and diagnostics controls",
  );
}

async function detectionChecks(page, profile) {
  const sampleRate = 11025,
    duration = 36;
  const pcm = new Int16Array(sampleRate * duration);
  for (const [start, bpm] of [
    [0, 120],
    [12, 100],
    [24, 150],
  ]) {
    for (let beat = 0; beat < 12; beat += 60 / bpm) {
      for (let i = 0; i < sampleRate * 0.16; i++) {
        const time = i / sampleRate,
          index = Math.round((start + beat) * sampleRate) + i;
        if (index < pcm.length)
          pcm[index] = Math.round(
            24000 *
              Math.sin(
                2 * Math.PI * (50 * time + 1.5 * (1 - Math.exp(-time * 40))),
              ) *
              Math.exp(-time * 24),
          );
      }
    }
  }
  const header = Buffer.alloc(44);
  header.write("RIFF");
  header.writeUInt32LE(36 + pcm.byteLength, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.byteLength, 40);
  const file = join(profile, "tempo-changes.wav");
  await writeFile(file, Buffer.concat([header, Buffer.from(pcm.buffer)]));
  await page.getByTitle("Music Library", { exact: true }).click();
  await page.getByTestId("import").setInputFiles(file);
  await page.waitForFunction(
    () => !document.querySelector(".import-btn")?.disabled,
    undefined,
    { timeout: 60000 },
  );
  const tracks = await page.evaluate(() =>
    window.localMusic.list("tempo-changes"),
  );
  assert.equal(tracks.length, 1);
  const track = tracks[0];
  assert.equal(track.status, "Estimated");
  assert.equal(track.tempoChanges.length, 2);
  for (const [i, time, bpm] of [
    [0, 12, 100],
    [1, 24, 150],
  ]) {
    assert(Math.abs(track.tempoChanges[i].time - time) < 0.15);
    assert(Math.abs(track.tempoChanges[i].bpm - bpm) < 1);
  }
  assert(track.analyzedSeconds >= 35.9);
  console.log(
    "PASS · real changing-tempo WAV import, Python detection, estimated map persistence and analysis coverage",
  );
}

async function keyLockChecks(page) {
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await page.getByLabel("Experience level").selectOption("Intermediate");
  await page.getByLabel("Key lock Deck A", { exact: true }).click();
  const until = Date.now() + 15000;
  while (
    (await page
      .getByLabel("Key lock Deck A", { exact: true })
      .getAttribute("aria-pressed")) !== "true"
  ) {
    if (Date.now() > until)
      throw Error("Key-lock worklet failed to initialize in Electron");
    await page.waitForTimeout(100);
  }
  await page.getByLabel("Play Deck A", { exact: true }).click();
  await page.getByLabel("Pause Deck A", { exact: true }).waitFor();
  await page.getByLabel("Tempo Deck A", { exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  for (let i = 0; i < 8; i++) {
    await page.getByLabel("Pause Deck A", { exact: true }).click();
    await page.getByLabel("Play Deck A", { exact: true }).click();
  }
  await page.getByLabel("Key lock Deck A", { exact: true }).click();
  await page.getByLabel("Pause Deck A", { exact: true }).waitFor();
  console.log(
    "PASS · Electron key-lock worklet registration, controls, rate changes, repeated pause/resume and manual bypass",
  );
}
