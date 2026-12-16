import { _electron as electron } from "playwright";
import { mkdtemp, mkdir, rm } from "node:fs/promises";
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
  const id = await page.evaluate(
    async () => (await window.localMusic.list("0"))[0].id,
  );
  const python = await desktop.evaluate(() => process.env.SMALLKAN_PYTHON);
  await desktop.evaluate(() => {
    process.env.SMALLKAN_PYTHON = "/missing-smallkan-python";
  });
  await row.getByTitle("Edit 0 metadata").click();
  await page.getByRole("button", { name: "Retry analysis" }).click();
  await page.waitForFunction(
    async (id) =>
      (await window.localMusic.list("0")).find((t) => t.id === id)?.job
        ?.state === "FAILED",
    id,
  );
  await desktop.evaluate((_electron, python) => {
    if (python) process.env.SMALLKAN_PYTHON = python;
    else delete process.env.SMALLKAN_PYTHON;
  }, python);
  await page.getByRole("button", { name: "Retry analysis" }).click();
  await page.waitForFunction(
    async (id) =>
      (await window.localMusic.list("0")).find((t) => t.id === id)?.job
        ?.state === "COMPLETED",
    id,
    { timeout: 60000 },
  );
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
