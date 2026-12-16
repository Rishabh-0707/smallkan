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
  console.log(
    "PASS · Electron renderer isolation, SQLite/FTS library, Python subprocess BPM/key results",
  );
} finally {
  await desktop?.close();
  await rm(profile, { recursive: true, force: true });
}
