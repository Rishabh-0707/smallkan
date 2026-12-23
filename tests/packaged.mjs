import assert from "node:assert/strict";
import { access, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { _electron as electron } from "playwright";

const [executable] = process.argv.slice(2);
assert(executable, "Pass the path to the packaged application executable");
const profile = await mkdtemp(join(tmpdir(), "smallkan-packaged-"));
let desktop;
try {
  desktop = await electron.launch({
    executablePath: resolve(executable),
    args: ["--user-data-dir=" + profile],
  });
  const { packaged, resources } = await desktop.evaluate(({ app }) => ({
    packaged: app.isPackaged,
    resources: process.resourcesPath,
  }));
  assert(packaged, "Expected the packaged application");
  await access(join(resources, "music-analysis", "analyze.py"));
  await access(join(resources, "app.asar.unpacked", "dist", "practice", "0.wav"));
  const page = await desktop.firstWindow();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  if (process.platform === "darwin" || process.platform === "win32") {
    const inputs = await page.evaluate(async () => {
      const count = await window.nativeMidiPads.start();
      await window.nativeMidiPads.stop();
      return count;
    });
    assert(Number.isInteger(inputs));
  }
  await page.getByLabel("Play Deck A", { exact: true }).click();
  await page.getByLabel("Pause Deck A", { exact: true }).waitFor();
  console.log("PASS · packaged desktop starts and plays its bundled practice track");
} finally {
  await desktop?.close();
  await rm(profile, { recursive: true, force: true });
}
