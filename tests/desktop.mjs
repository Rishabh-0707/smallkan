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
  console.log(
    "PASS · dynamic tempo editor, SQLite persistence, native grid validation, reload and diagnostics controls",
  );
}
