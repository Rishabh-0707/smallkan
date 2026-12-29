import { queueExchangeChecks } from "./queue-exchange.mjs";
import { smartPlaylistChecks } from "./smart-playlists.mjs";
import { preparationChecks } from "./preparation.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const wav = fileURLToPath(new URL("../public/practice/0.wav", import.meta.url));
export async function exercise(page, desktop = null) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  const playA = page.getByRole("button", { name: "Play Deck A", exact: true });
  await playA.click();
  await page
    .getByRole("button", { name: "Pause Deck A", exact: true })
    .waitFor();
  await page.getByLabel("Experience level").selectOption("Intermediate");
  await page
    .getByRole("button", { name: "Pause Deck A", exact: true })
    .waitFor();
  const deck = page.locator("section.deck-A");
  await deck.getByRole("button", { name: "1", exact: true }).click();
  await deck.getByRole("button", { name: "Toggle loop Deck A" }).click();
  await page.getByLabel("Seek Deck A").focus();
  await page.keyboard.press("ArrowRight");
  await page.getByLabel("Deck A low", { exact: true }).focus();
  await page.keyboard.press("ArrowLeft");
  await page.getByLabel("Play Deck B", { exact: true }).click();
  await page.getByLabel("Crossfader", { exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await page.getByLabel("Experience level").selectOption("Basic");
  await page.getByLabel("Search tracks").fill("Night");
  await page.getByLabel("Search tracks").press("z");
  assert.equal(
    await page.getByLabel("Pause Deck A", { exact: true }).count(),
    1,
  );
  await page.getByLabel("Search tracks").fill("");
  await page.getByTitle("Beat Lab", { exact: true }).click();
  const rhythm = page.getByLabel("Rhythm preset", { exact: true });
  const originalRhythm = await rhythm.inputValue();
  await rhythm.selectOption("Breakbeat");
  assert.equal(await rhythm.inputValue(), "Breakbeat");
  await rhythm.selectOption(originalRhythm);
  const drops = page.getByRole("region", { name: "Live drops", exact: true });
  await drops.getByRole("button", { name: "Build then drop" }).click();
  await drops.getByText("Drop queued", { exact: true }).waitFor();
  await drops.getByRole("button", { name: "Cancel drop" }).click();
  await drops.getByText("Drop queued", { exact: true }).waitFor({ state: "hidden" });
  const padSample = page.getByRole("group", { name: "Pad sample", exact: true });
  await padSample.getByLabel("Pad for sample", { exact: true }).selectOption("15");
  const fixtureWav = Buffer.alloc(1644);
  Buffer.from("524946466406000057415645666d74201000000001000100401f0000803e0000020010006461746140060000", "hex").copy(fixtureWav);
  fixtureWav.writeInt16LE(7000, 44 + 440);
  await padSample.getByLabel("Import WAV sample", { exact: true }).setInputFiles({
    name: "pad-test.wav", mimeType: "audio/wav", buffer: fixtureWav,
  });
  await padSample.getByText("pad-test.wav · 0.100 s", { exact: true }).waitFor();
  const clips = page.getByRole("region", { name: "Live clips", exact: true });
  await clips.getByLabel("Clip launch mode", { exact: true }).selectOption("1");
  await clips.getByRole("button", { name: "Launch clip on Impact", exact: true }).click();
  await clips.getByText("Playing", { exact: true }).waitFor();
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await page.getByRole("button", { name: "Pause Deck A", exact: true }).waitFor();
  await page.getByRole("button", { name: "Pause Deck B", exact: true }).waitFor();
  await page.getByTitle("Beat Lab", { exact: true }).click();
  await clips.getByText("Playing", { exact: true }).waitFor();
  await clips.getByRole("button", { name: "Stop clip on Impact", exact: true }).click();
  await clips.getByText("Playing", { exact: true }).waitFor({ state: "hidden" });
  await padSample.getByLabel("Pad for sample", { exact: true }).selectOption("15");
  await padSample.getByLabel("Import WAV sample", { exact: true }).setInputFiles({
    name: "bad.wav", mimeType: "audio/wav", buffer: Buffer.alloc(10),
  });
  await page.getByText("Use a WAV file up to 8 MiB", { exact: true }).waitFor();
  await padSample.getByText("pad-test.wav · 0.100 s", { exact: true }).waitFor();
  await padSample.getByLabel("Pad sample trim start", { exact: true }).fill("0.02");
  await padSample.getByLabel("Pad sample trim end", { exact: true }).fill("0.07");
  await padSample.getByRole("button", { name: "Save trim", exact: true }).click();
  await padSample.getByRole("button", { name: "Preview pad sample", exact: true }).click();
  const waveform = padSample.getByRole("img", { name: "Sample waveform", exact: true });
  const plot = await waveform.boundingBox();
  assert(plot);
  await waveform.click({ position: { x: plot.width / 2, y: plot.height / 2 } });
  const slices = padSample.getByLabel("Sample slice", { exact: true });
  assert.equal(await slices.getByRole("option").count(), 2);
  await padSample.getByLabel("Sample split time", { exact: true }).fill("0.025");
  await padSample.getByRole("button", { name: "Add split", exact: true }).click();
  assert.equal(await slices.getByRole("option").count(), 3);
  await padSample.getByRole("button", { name: "Remove split 1 at 0.025 s", exact: true }).click();
  assert.equal(await slices.getByRole("option").count(), 2);
  const destination = padSample.getByLabel("Slice destination pad", { exact: true });
  const assign = padSample.getByRole("button", { name: "Assign slice to pad", exact: true });
  await slices.selectOption("0");
  await destination.selectOption("13");
  await assign.click();
  await page.getByText("Slice assigned to Pluck", { exact: true }).waitFor();
  await slices.selectOption("1");
  await destination.selectOption("14");
  await padSample.getByRole("button", { name: "Preview slice", exact: true }).click();
  await assign.click();
  await page.getByText("Slice assigned to Chime", { exact: true }).waitFor();
  await padSample.getByLabel("Pad for sample", { exact: true }).selectOption("0");
  const step = page.getByLabel("Kick step 2", { exact: true });
  const before = await step.getAttribute("aria-pressed");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const midiInput = page.getByLabel("Import MIDI drum pattern", { exact: true });
  await midiInput.setInputFiles({
    name: "test-drums.mid", mimeType: "audio/midi",
    buffer: Buffer.from("4d546864000000060000000100604d54726b0000000c189924641889240000ff2f00", "hex"),
  });
  await page.getByText("MIDI pattern loaded · 1 imported", { exact: true }).waitFor();
  assert.equal(await step.getAttribute("aria-pressed"), "true");
  if (!desktop) {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export current pattern as MIDI", exact: true }).click();
    const file = await download;
    assert.equal(file.suggestedFilename(), "smallkan-pattern.mid");
    assert.equal((await readFile(await file.path())).subarray(0, 4).toString(), "MThd");
  }
  await page.getByRole("button", { name: "Load", exact: true }).click();
  await step.click();
  assert.notEqual(await step.getAttribute("aria-pressed"), before);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("button", { name: "Generate variation" }).click();
  await page.getByRole("button", { name: "Load", exact: true }).click();
  assert.notEqual(await step.getAttribute("aria-pressed"), before);
  const patternName = page.getByLabel("Pattern name", { exact: true });
  const patterns = page.getByLabel("Named patterns", { exact: true });
  const saveNamed = page.getByRole("button", { name: "Save as named pattern" });
  const loadNamed = page.getByRole("button", {
    name: "Load selected",
    exact: true,
  });
  await patternName.fill("Opening groove");
  await saveNamed.click();
  await step.click();
  await patternName.fill("Alternate groove");
  await saveNamed.click();
  await patternName.fill("opening groove");
  await saveNamed.click();
  await page
    .getByText("That pattern name is already saved", { exact: true })
    .waitFor();
  const arrangement = page.getByRole("region", { name: "Pattern arrangement" });
  const addPattern = arrangement.getByLabel("Pattern to add");
  await addPattern.selectOption({ label: "Opening groove" });
  await arrangement.getByRole("button", { name: "Add to arrangement" }).click();
  await addPattern.selectOption({ label: "Alternate groove" });
  await arrangement.getByRole("button", { name: "Add to arrangement" }).click();
  await arrangement.getByRole("button", { name: "Move entry 2 up" }).click();
  await arrangement.getByLabel("Bars for entry 1").selectOption("2");
  const savedArrangements = arrangement.getByLabel("Saved arrangements", { exact: true });
  const arrangementName = arrangement.getByLabel("Arrangement name", { exact: true });
  const loopArrangement = arrangement.getByLabel("Loop on playback", { exact: true });
  const saveArrangement = arrangement.getByRole("button", { name: "Save as named arrangement", exact: true });
  await arrangement.getByRole("button", { name: "Add track", exact: true }).click();
  await addPattern.selectOption({ label: "Opening groove" });
  await arrangement.getByRole("button", { name: "Add to arrangement" }).click();
  await arrangement.getByRole("button", { name: "Mute track 2", exact: true }).click();
  const layerVolume = arrangement.getByLabel("Volume track 2", { exact: true });
  const layerPan = arrangement.getByLabel("Pan track 2", { exact: true });
  await layerVolume.fill("0.62");
  await layerPan.fill("-0.4");
  await arrangement.getByLabel("Track to edit").selectOption("0");
  const automation = arrangement.getByRole("group", { name: "Track automation" });
  const transition = automation.getByLabel("Automation transition");
  const undoAutomation = automation.getByRole("button", { name: "Undo automation", exact: true });
  const redoAutomation = automation.getByRole("button", { name: "Redo automation", exact: true });
  assert(await undoAutomation.isDisabled());
  await automation.getByLabel("Automation bar").fill("2");
  await automation.getByLabel("Automation value").fill("0.45");
  await automation.getByRole("button", { name: "Add point", exact: true }).click();
  await transition.selectOption("linear");
  await automation.getByLabel("Automation control").selectOption("pan");
  await automation.getByLabel("Automation value").fill("-0.6");
  await automation.getByRole("button", { name: "Add point", exact: true }).click();
  const timeline = automation.getByRole("group", { name: "Automation timeline" });
  const volumeLane = timeline.getByRole("group", { name: "Volume automation lane" });
  const panLane = timeline.getByRole("group", { name: "Pan automation lane" });
  const volumeAtTwo = volumeLane.getByRole("button", { name: "Volume point at bar 2", exact: true });
  async function clickLane(lane, bar, fraction) {
    const surface = lane.locator(".automation-plot");
    await surface.scrollIntoViewIfNeeded();
    const plot = await surface.boundingBox();
    assert(plot);
    await page.mouse.click(plot.x + (bar - 1) * plot.width / 3 + 2, plot.y + fraction * plot.height);
  }
  async function dragPoint(lane, name, to, heightChange = 0) {
    const marker = lane.getByRole("button", { name, exact: true });
    await marker.hover();
    const from = await marker.boundingBox();
    const plot = await lane.locator(".automation-plot").boundingBox();
    assert(from && plot);
    const y = from.y + from.height / 2;
    await page.mouse.move(from.x + from.width / 2, y);
    await page.mouse.down();
    await lane.getByRole("button", { name, exact: true, pressed: true }).waitFor();
    await page.mouse.move(plot.x + (to - 1) * plot.width / 3, y + heightChange * plot.height, { steps: 8 });
    await page.mouse.up();
  }
  const automationValue = automation.getByLabel("Automation value");
  await clickLane(volumeLane, 3, 0.5);
  const newVolume = volumeLane.getByRole("button", { name: "Volume point at bar 3", exact: true });
  await newVolume.waitFor();
  assert(Math.abs(Number(await automationValue.inputValue()) - 0.5) <= 0.02);
  await dragPoint(volumeLane, "Volume point at bar 2", 3);
  await volumeLane.getByText("Volume already has a point at bar 3.", { exact: true }).waitFor();
  await volumeAtTwo.press("ControlOrMeta+z");
  await newVolume.waitFor({ state: "detached" });
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await newVolume.waitFor();
  await newVolume.click();
  await volumeLane.getByRole("button", { name: "Delete selected volume point" }).click();
  await newVolume.waitFor({ state: "detached" });
  await undoAutomation.click();
  await newVolume.waitFor();
  await newVolume.press("Control+y");
  await newVolume.waitFor({ state: "detached" });
  await dragPoint(volumeLane, "Volume point at bar 2", 1);
  assert.equal(await automationValue.inputValue(), "0.45");
  await dragPoint(volumeLane, "Volume point at bar 1", 1, -0.2);
  const editedVolume = Number(await automationValue.inputValue());
  assert(Math.abs(editedVolume - 0.65) <= 0.02);
  const volumeAtOne = volumeLane.getByRole("button", { name: "Volume point at bar 1", exact: true });
  await arrangement.getByLabel("Track to edit").selectOption("1");
  assert(await undoAutomation.isDisabled());
  await arrangement.getByLabel("Track to edit").selectOption("0");
  await volumeAtOne.press("ControlOrMeta+z");
  assert.equal(await automationValue.inputValue(), "0.45");
  await redoAutomation.click();
  assert.equal(Number(await automationValue.inputValue()), editedVolume);
  await clickLane(panLane, 1, 0.5);
  const newPan = panLane.getByRole("button", { name: "Pan point at bar 1", exact: true });
  await newPan.waitFor();
  assert(Math.abs(Number(await automationValue.inputValue())) <= 0.04);
  await newPan.press("Delete");
  await newPan.waitFor({ state: "detached" });
  await dragPoint(panLane, "Pan point at bar 2", 3);
  await dragPoint(panLane, "Pan point at bar 3", 3, -0.15);
  const editedPan = Number(await automationValue.inputValue());
  assert(Math.abs(editedPan + 0.3) <= 0.04);
  const movedPan = panLane.getByRole("button", { name: "Pan point at bar 3" });
  await movedPan.press("ArrowLeft");
  await page.keyboard.press("ControlOrMeta+z");
  assert(await redoAutomation.isEnabled());
  await movedPan.press("ArrowLeft");
  assert(await redoAutomation.isDisabled());
  await panLane.getByRole("button", { name: "Pan point at bar 2" }).press("ArrowRight");
  assert.equal(await automation.getByLabel("Automation bar").inputValue(), "3");
  await loopArrangement.check();
  await arrangementName.fill("Loop set");
  await saveArrangement.click();
  await loopArrangement.uncheck();
  await transition.selectOption("step");
  await automation.getByRole("button", { name: "Remove volume at bar 1" }).click();
  await automation.getByLabel("Automation value").fill("0.4");
  await automation.getByRole("button", { name: "Update point", exact: true }).click();
  await layerVolume.fill("0.8");
  await layerPan.fill("0.2");
  await arrangementName.fill("Encore");
  await saveArrangement.click();
  if (!desktop) {
    const download = page.waitForEvent("download");
    await arrangement.getByRole("button", { name: "Export selected arrangement as MIDI", exact: true }).click();
    const file = await download;
    assert.equal(file.suggestedFilename(), "Encore.mid");
    const bytes = await readFile(await file.path());
    assert.equal(bytes.subarray(0, 4).toString(), "MThd");
    assert.equal(bytes.readUInt16BE(8), 1);
    assert.equal(bytes.readUInt16BE(10), 3);
  }
  await patternName.clear();
  await page.getByRole("button", { name: "Play pattern", exact: true }).focus();
  await page.keyboard.press("q");
  await page.getByRole("button", { name: "Play pattern" }).click();
  await page.getByRole("button", { name: "Record pads", exact: true }).click();
  await patterns.selectOption({ label: "Opening groove" });
  await page.getByRole("button", { name: "Queue for next bar" }).click();
  await page
    .getByRole("button", { name: "Kick step 2", pressed: before !== "true" })
    .waitFor();
  assert.notEqual(await step.getAttribute("aria-pressed"), before);
  await page.getByRole("button", { name: "Stop pattern" }).waitFor();
  await page
    .getByRole("button", { name: "Record pads", exact: true })
    .waitFor();
  await page.getByRole("button", { name: "Record", exact: true }).click();
  await page.waitForTimeout(700);
  const downloading = desktop
    ? null
    : page.waitForEvent("download", { timeout: 20000 });
  await page.getByRole("button", { name: "Stop rec" }).click();
  if (desktop)
    await page.getByText("Recording saved", { exact: true }).waitFor();
  const file = desktop ?? (await (await downloading).path());
  const recording = await readFile(file);
  assert(recording.length > 300);
  const peak = await page.evaluate(async (encoded) => {
    const ctx = new AudioContext();
    try {
      const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
      const buf = await ctx.decodeAudioData(bytes.buffer);
      return buf
        .getChannelData(0)
        .reduce((m, s) => Math.max(m, Math.abs(s)), 0);
    } finally {
      await ctx.close();
    }
  }, recording.toString("base64"));
  assert(peak > 0.01, "Recorded master must contain a signal");
  await page.getByRole("button", { name: "Stop pattern" }).click();
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await page.getByLabel("Pause Deck A", { exact: true }).click();
  await page.getByLabel("Pause Deck B", { exact: true }).click();
  await page.getByTestId("import").setInputFiles(wav);
  const importRow = page
    .locator("tbody tr")
    .filter({ hasText: "Local artist" });
  await importRow.waitFor({ timeout: 45000 });
  await page.waitForFunction(
    () => !document.querySelector(".import-btn")?.disabled,
    {},
    { timeout: 60000 },
  );
  if (desktop) {
    const rows = await page.evaluate(() => window.localMusic.list("0"));
    assert.equal(rows.length, 1);
    assert.equal(rows[0].status, "Estimated");
    assert(Math.abs(rows[0].bpm - 124) < 1);
    assert.equal(rows[0].key, "A minor");
  }
  await importRow.getByTitle("Load into Deck B").click();
  await page.waitForFunction(
    () => document.querySelector("section.deck-B h3")?.textContent === "0",
  );
  await page.getByTestId("import").setInputFiles(wav);
  await page.getByText("Already in your library", { exact: false }).waitFor();
  await page.evaluate(() => {
    const key = "smallkan.patternArrangement";
    const { tracks } = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify(tracks[0].entries));
  });
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  assert.equal(await page.locator("section.deck-B h3").innerText(), "0");
  assert.equal(await page.locator("tbody tr").count(), 7);
  await page.getByTitle("Beat Lab", { exact: true }).click();
  await padSample.getByLabel("Pad for sample", { exact: true }).selectOption("15");
  await padSample.getByText("pad-test.wav · 0.100 s", { exact: true }).waitFor();
  assert.equal(await padSample.getByLabel("Pad sample trim start", { exact: true }).inputValue(), "0.02");
  assert.equal(await padSample.getByLabel("Pad sample trim end", { exact: true }).inputValue(), "0.07");
  await padSample.getByRole("button", { name: "Restore built-in sound", exact: true }).click();
  await padSample.getByText(/Built-in sound/).waitFor();
  for (const [target, start, end] of [["13", 0, 0.05], ["14", 0.05, 0.1]]) {
    await padSample.getByLabel("Pad for sample", { exact: true }).selectOption(target);
    await padSample.getByText("pad-test.wav · 0.100 s", { exact: true }).waitFor();
    assert(Math.abs(Number(await padSample.getByLabel("Pad sample trim start", { exact: true }).inputValue()) - start) < 0.002);
    assert(Math.abs(Number(await padSample.getByLabel("Pad sample trim end", { exact: true }).inputValue()) - end) < 0.002);
    await padSample.getByRole("button", { name: "Restore built-in sound", exact: true }).click();
    await padSample.getByText(/Built-in sound/).waitFor();
  }
  await padSample.getByLabel("Pad for sample", { exact: true }).selectOption("0");
  assert.equal(await arrangement.getByLabel("Bars for entry 1").inputValue(), "2");
  assert.equal(await arrangement.getByLabel("Volume track 1", { exact: true }).inputValue(), "1");
  assert.equal(await arrangement.getByLabel("Pan track 1", { exact: true }).inputValue(), "0");
  assert.equal(await transition.inputValue(), "step");
  await arrangement.getByRole("button", { name: "Play arrangement", exact: true }).click();
  await arrangement.locator('li[aria-current="step"]').filter({ hasText: "Alternate groove" }).waitFor();
  await arrangement.locator('li[aria-current="step"]').filter({ hasText: "Opening groove" }).waitFor();
  await arrangement.getByRole("button", { name: "Play arrangement", exact: true }).waitFor();
  await savedArrangements.selectOption({ label: "Loop set" });
  await arrangement.getByRole("button", { name: "Load selected arrangement", exact: true }).click();
  assert(await loopArrangement.isChecked());
  assert(await undoAutomation.isDisabled() && await redoAutomation.isDisabled());
  assert.equal(await transition.inputValue(), "linear");
  const savedVolumePoint = `Bar 1 · Volume ${Math.round(editedVolume * 100)}%`;
  await automation.getByRole("button", { name: savedVolumePoint }).waitFor();
  await automation.getByRole("button", { name: `Bar 3 · Pan ${Math.round(editedPan * 100)}%` }).waitFor();
  await arrangement.getByRole("button", { name: "Play saved arrangement", exact: true }).click();
  await arrangement.getByText(/Loop set · Playing entry/).waitFor();
  await padSample.getByLabel("Pad for sample", { exact: true }).selectOption("15");
  const sceneLoop = Buffer.alloc(44 + 2 * 8000 * 2);
  fixtureWav.copy(sceneLoop, 0, 0, 44);
  sceneLoop.writeUInt32LE(sceneLoop.length - 8, 4);
  sceneLoop.writeUInt32LE(sceneLoop.length - 44, 40);
  for (let i = 0; i < 16000; i++)
    sceneLoop.writeInt16LE(Math.round(4000 * Math.sin(2 * Math.PI * 220 * i / 8000)), 44 + i * 2);
  await padSample.getByLabel("Import WAV sample", { exact: true }).setInputFiles({
    name: "scene-loop-test.wav", mimeType: "audio/wav", buffer: sceneLoop,
  });
  await clips.getByLabel("Clip launch mode", { exact: true }).selectOption("1");
  await clips.getByLabel("Key lock for new loops", { exact: true }).check();
  await clips.getByRole("button", { name: "Launch clip on Impact", exact: true }).click();
  await clips.getByText("Playing", { exact: true }).waitFor();
  const muteLayer = arrangement.getByRole("button", { name: "Mute track 2", exact: true });
  const soloLayer = arrangement.getByRole("button", { name: "Solo track 2", exact: true });
  assert.equal(await muteLayer.getAttribute("aria-pressed"), "true");
  await muteLayer.click();
  await soloLayer.click();
  assert.equal(await muteLayer.getAttribute("aria-pressed"), "false");
  assert.equal(await soloLayer.getAttribute("aria-pressed"), "true");
  assert.equal(await layerVolume.inputValue(), "0.62");
  assert.equal(await layerPan.inputValue(), "-0.4");
  await layerVolume.fill("0.35");
  await layerPan.fill("0.5");
  await arrangement.getByRole("button", { name: "Save live volume and pan", exact: true }).click();
  await arrangement.getByRole("region", { name: "Live scenes" })
    .getByRole("button", { name: "Launch scene Encore", exact: true }).click();
  await arrangement.getByText(/Encore · Playing entry/).waitFor();
  await clips.getByText("Playing", { exact: true }).waitFor();
  await clips.getByText("Key locked", { exact: true }).waitFor();
  await clips.getByRole("button", { name: "Stop clip on Impact", exact: true }).click();
  assert.equal(await layerVolume.inputValue(), "0.8");
  assert.equal(await layerPan.inputValue(), "0.2");
  await arrangement.getByRole("button", { name: "Play arrangement", exact: true }).waitFor();
  await savedArrangements.selectOption({ label: "Encore" });
  await arrangement.getByRole("button", { name: "Load selected arrangement", exact: true }).click();
  await automation.getByRole("button", { name: "Bar 3 · Pan 40%" }).waitFor();
  assert.equal(await transition.inputValue(), "step");
  assert.equal(await automation.getByRole("button", { name: savedVolumePoint }).count(), 0);
  await savedArrangements.selectOption({ label: "Loop set" });
  await arrangement.getByRole("button", { name: "Load selected arrangement", exact: true }).click();
  assert.equal(await layerVolume.inputValue(), "0.35");
  assert.equal(await layerPan.inputValue(), "0.5");
  assert.equal(await transition.inputValue(), "linear");
  await loopArrangement.uncheck();
  await patterns.selectOption({ label: "Alternate groove" });
  await loadNamed.click();
  assert.equal(await step.getAttribute("aria-pressed"), before);
  await step.click();
  await page
    .getByRole("button", { name: "Update selected", exact: true })
    .click();
  await step.click();
  await loadNamed.click();
  assert.notEqual(await step.getAttribute("aria-pressed"), before);
  await page
    .getByRole("button", { name: "Delete selected", exact: true })
    .click();
  assert.equal(
    await patterns.getByRole("option", { name: "Alternate groove" }).count(),
    0,
  );
  assert(await arrangement.getByRole("button", { name: "Play arrangement", exact: true }).isDisabled());
  await arrangement.getByRole("button", { name: "Remove entry 1" }).click();
  assert(await arrangement.getByRole("button", { name: "Play arrangement", exact: true }).isEnabled());
  await page.getByTitle("DJ Academy", { exact: true }).click();
  await page.getByRole("button", { name: "Practice", exact: true }).click();
  await page.locator(".pads button").first().click();
  await page.getByText("Understand BPM", { exact: true }).waitFor();
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await page.getByLabel("Master BPM", { exact: true }).fill("125");
  await page.getByLabel("Master BPM", { exact: true }).press("Enter");
  await page.getByText("Meet the decks", { exact: true }).waitFor();
  await page.getByLabel("Load Night Transit into Deck A").click();
  await page.getByText("Play your first song", { exact: true }).waitFor();
  await page.getByLabel("Play Deck A", { exact: true }).click();
  await page.getByText("Load a second song", { exact: true }).waitFor();
  await page.getByLabel("Load Tidal Motion into Deck B").click();
  await page
    .locator(".lesson-banner")
    .getByText("Match the tempo", { exact: true })
    .waitFor();
  await page
    .locator("section.deck-B")
    .getByRole("button", { name: "Sync", exact: true })
    .click();
  await page.getByLabel("Play Deck B", { exact: true }).click();
  await page.getByLabel("Pause Deck B", { exact: true }).waitFor();
  const fader = page.getByLabel("Crossfader", { exact: true });
  await fader.focus();
  await fader.press("End");
  const low = page.getByLabel("Deck A low", { exact: true });
  await low.focus();
  await low.press("Home");
  await page.getByTitle("Beat Lab", { exact: true }).click();
  await page.getByLabel("Kick step 2", { exact: true }).click();
  await page.getByRole("button", { name: "Play pattern" }).click();
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await fader.focus();
  await fader.press("Home");
  await fader.press("End");
  await page.getByTitle("DJ Academy", { exact: true }).click();
  await page.getByText("11 / 11 complete", { exact: true }).waitFor();
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await page
    .getByRole("button", { name: "Transition plan", exact: true })
    .click();
  await page.getByRole("button", { name: "Approve and start blend" }).click();
  await page.getByRole("button", { name: "Cancel blend" }).click();
  assert.equal(
    await page.getByRole("button", { name: "Cancel blend" }).count(),
    0,
  );
  await page.getByTitle("Beat Lab", { exact: true }).click();
  if (
    await page
      .getByRole("button", { name: "Stop pattern", exact: true })
      .count()
  )
    await page
      .getByRole("button", { name: "Stop pattern", exact: true })
      .click();
  await page.getByLabel("Pattern length", { exact: true }).selectOption("64");
  await page.getByLabel("Edit bar 4", { exact: true }).click();
  const last = page.getByLabel("Kick step 64", { exact: true });
  const prior = await last.getAttribute("aria-pressed");
  await last.click();
  await page.getByLabel("Pattern length", { exact: true }).selectOption("16");
  await page.getByLabel("Pattern length", { exact: true }).selectOption("64");
  await page.getByLabel("Edit bar 4", { exact: true }).click();
  assert.notEqual(await last.getAttribute("aria-pressed"), prior);
  await page.getByLabel("Swing delay", { exact: true }).focus();
  await page.keyboard.press("End");
  await page
    .getByRole("button", { name: "Start metronome", exact: true })
    .click();
  await page.getByRole("button", { name: "Play pattern", exact: true }).click();
  await page.getByRole("button", { name: "Stop pattern", exact: true }).click();
  await page
    .getByRole("button", { name: "Stop metronome", exact: true })
    .click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  await page.getByTitle("Beat Lab", { exact: true }).click();
  assert.equal(
    await page.getByLabel("Pattern length", { exact: true }).inputValue(),
    "64",
  );
  assert.equal(
    await page.getByLabel("Swing delay", { exact: true }).inputValue(),
    "0.5",
  );
  await page.getByLabel("Edit bar 4", { exact: true }).click();
  assert.notEqual(await last.getAttribute("aria-pressed"), prior);
  await page
    .getByLabel("Edit step properties", { exact: true })
    .selectOption("63");
  await page.getByLabel("Step velocity", { exact: true }).focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  await page.getByLabel("Step probability", { exact: true }).focus();
  await page.keyboard.press("Home");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  await page.getByTitle("Beat Lab", { exact: true }).click();
  await page
    .getByLabel("Edit step properties", { exact: true })
    .selectOption("63");
  assert.equal(
    await page.getByLabel("Step velocity", { exact: true }).inputValue(),
    "0.01",
  );
  assert.equal(
    await page.getByLabel("Step probability", { exact: true }).inputValue(),
    "0",
  );
  await page.getByLabel("Instrument microtiming", { exact: true }).focus();
  await page.keyboard.press("Home");
  if (!desktop) {
    await page.evaluate(() => {
      const access = new EventTarget();
      const input = {
        id: "test-pads",
        name: "Test pads",
        state: "connected",
        onmidimessage: null,
        close: async () => {},
      };
      const other = { ...input, id: "other-pads", name: "Other pads" };
      access.inputs = new Map([[input.id, input], [other.id, other]]);
      Object.defineProperty(navigator, "requestMIDIAccess", {
        configurable: true,
        value: async ({ sysex }) => {
          if (sysex) throw Error("The pad controller requested SysEx");
          return access;
        },
      });
      window.testMidiInput = input;
      window.otherMidiInput = other;
    });
    await page.getByRole("button", { name: "Enable MIDI pads" }).click();
    await page.getByLabel("MIDI inputs").getByText(/2 MIDI inputs/).waitFor();
    await page.getByLabel("MIDI controller").selectOption({ label: "Test pads" });
    await page.getByLabel("MIDI target", { exact: true }).selectOption("15");
    await page.getByRole("button", { name: "MIDI Learn", exact: true }).click();
    await page.evaluate(() => {
      for (const data of [[0x83, 72, 100], [0x93, 72, 0], [0x93, 72, 95]])
        window.testMidiInput.onmidimessage({ data: Uint8Array.from(data) });
    });
    await page.getByLabel("MIDI mapping").filter({ hasText: "Note 72 · channel 4" }).waitFor();
    // The earlier deletion check removed a pattern shared by both saved scenes.
    await patternName.fill("Alternate groove");
    await saveNamed.click();
    const target = page.getByLabel("MIDI target", { exact: true });
    await target.focus();
    const sendPerformanceNote = (note) => page.evaluate((number) => {
      window.testMidiInput.onmidimessage({ data: Uint8Array.of(0x93, number, 100) });
    }, note);
    for (const [label, note] of [
      ["Launch clip on Impact", 101], ["Stop clip on Impact", 102],
      ["Launch scene Loop set", 103], ["Launch scene Encore", 104],
      ["Launch one-shot on Impact", 105],
    ]) {
      await target.selectOption({ label });
      await page.getByRole("button", { name: "MIDI Learn", exact: true }).click();
      await sendPerformanceNote(note);
      await page.getByLabel("MIDI mapping").filter({ hasText: `Note ${note} · channel 4` }).waitFor();
    }
    await clips.getByLabel("Clip launch mode", { exact: true }).selectOption("1");
    await clips.getByLabel("Key lock for new loops", { exact: true }).check();
    await sendPerformanceNote(103);
    await arrangement.getByText(/Loop set · Playing entry/).waitFor();
    await sendPerformanceNote(101);
    await clips.getByText("Playing", { exact: true }).waitFor();
    await clips.getByText("Key locked", { exact: true }).waitFor();
    await sendPerformanceNote(104);
    await arrangement.getByText(/Encore · Playing entry/).waitFor();
    await clips.getByText("Key locked", { exact: true }).waitFor();
    await sendPerformanceNote(102);
    await clips.getByText("Playing", { exact: true }).waitFor({ state: "hidden" });
    await sendPerformanceNote(105);
    await clips.getByText("Playing", { exact: true }).waitFor();
    assert.equal(await clips.getByText("Key locked", { exact: true }).count(), 0);
    await sendPerformanceNote(102);
    await arrangement.getByRole("button", { name: "Stop arrangement", exact: true }).click();
    await target.selectOption("15");
    await page.evaluate(() => {
      const start = AudioBufferSourceNode.prototype.start;
      window.midiCalibrationClicks = [];
      window.restoreMidiCalibrationClicks = () => {
        AudioBufferSourceNode.prototype.start = start;
      };
      AudioBufferSourceNode.prototype.start = function (when, ...args) {
        window.midiCalibrationClicks.push(when);
        return start.call(this, when, ...args);
      };
    });
    await page.getByRole("button", { name: "Start metronome" }).click();
    await page.waitForFunction(() => window.midiCalibrationClicks.length >= 2);
    await page.getByRole("button", { name: "Calibrate MIDI latency" }).click();
    await page.evaluate(() => {
      window.restoreMidiCalibrationClicks();
      const [first, second] = window.midiCalibrationClicks.slice(-2);
      const period = second - first;
      const clock = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, "currentTime");
      try {
        for (let i = 0; i < 8; i++) {
          Object.defineProperty(BaseAudioContext.prototype, "currentTime", {
            configurable: true,
            get: () => second + (i + 1) * period + 0.05,
          });
          window.testMidiInput.onmidimessage({ data: Uint8Array.from([0x93, 72, 95]) });
        }
      } finally {
        Object.defineProperty(BaseAudioContext.prototype, "currentTime", clock);
      }
    });
    await page.getByLabel("MIDI recording offset").filter({ hasText: "50 ms" }).waitFor();
    await page.getByRole("button", { name: "Stop metronome" }).click();
    await page.getByLabel("MIDI target").selectOption({ label: "Crossfader" });
    await page.getByRole("button", { name: "MIDI Learn", exact: true }).click();
    await page.evaluate(() => {
      window.testMidiInput.onmidimessage({ data: Uint8Array.from([0xb3, 21, 42]) });
    });
    await page.getByLabel("MIDI mapping").filter({ hasText: "CC 21 · channel 4" }).waitFor();
    await page.getByTitle("Mix Studio", { exact: true }).click();
    await page.evaluate(() => {
      window.testMidiInput.onmidimessage({ data: Uint8Array.from([0xb3, 21, 127]) });
    });
    await page.waitForFunction(() => document.querySelector('[aria-label="Crossfader"]').value === "1");
    await page.getByLabel("MIDI pickup", { exact: true }).check();
    await page.evaluate(() => {
      window.testMidiInput.onmidimessage({ data: Uint8Array.from([0xb3, 21, 0]) });
    });
    assert.equal(await page.getByLabel("Crossfader", { exact: true }).inputValue(), "1");
    await page.evaluate(() => {
      for (const value of [127, 0])
        window.testMidiInput.onmidimessage({ data: Uint8Array.from([0xb3, 21, value]) });
    });
    await page.waitForFunction(() => document.querySelector('[aria-label="Crossfader"]').value === "0");
    await page.getByLabel("MIDI pickup", { exact: true }).uncheck();
    await page.evaluate(() => {
      window.testMidiInput.onmidimessage({ data: Uint8Array.from([0xb3, 21, 127]) });
    });
    await page.waitForFunction(() => document.querySelector('[aria-label="Crossfader"]').value === "1");
    await page.getByTitle("Beat Lab", { exact: true }).click();
    await page.getByLabel("MIDI target", { exact: true }).selectOption("15");
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export MIDI profile" }).click();
    const mappingFile = await downloaded;
    assert.equal(mappingFile.suggestedFilename(), "smallkan-midi-profile.json");
    await page.getByLabel("MIDI controller").selectOption({ label: "Other pads" });
    await page.getByLabel("MIDI recording offset").filter({ hasText: /^0 ms$/ }).waitFor();
    await page.getByLabel("MIDI mapping").filter({ hasText: "Default note 51" }).waitFor();
    await page.getByLabel("MIDI mapping file").setInputFiles(await mappingFile.path());
    await page.getByLabel("MIDI mapping").filter({ hasText: "Note 72 · channel 4" }).waitFor();
    await page.getByLabel("MIDI target").selectOption({ label: "Crossfader" });
    await page.getByLabel("MIDI mapping").filter({ hasText: "CC 21 · channel 4" }).waitFor();
    const legacy = Array(16).fill(null);
    legacy[15] = { channel: 6, note: 81 };
    await page.getByLabel("MIDI mapping file").setInputFiles({
      name: "smallkan-midi-pads.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ format: "smallkan-midi-pads", version: 1, bindings: legacy })),
    });
    await page.getByLabel("MIDI target").selectOption("15");
    await page.getByLabel("MIDI mapping").filter({ hasText: "Note 81 · channel 7" }).waitFor();
    await page.getByLabel("MIDI target").selectOption({ label: "Launch scene Encore" });
    await page.getByLabel("MIDI mapping").filter({ hasText: "Note 104 · channel 4" }).waitFor();
    await page.getByTitle("Mix Studio", { exact: true }).click();
    await page.evaluate(() => {
      window.otherMidiInput.onmidimessage({ data: Uint8Array.from([0xb3, 21, 0]) });
    });
    await page.waitForFunction(() => document.querySelector('[aria-label="Crossfader"]').value === "0");
    await page.getByTitle("Beat Lab", { exact: true }).click();
    await page.getByRole("button", { name: "Remove controller profile" }).click();
  }
  await page.getByRole("button", { name: "Play pattern", exact: true }).click();
  await page.getByRole("button", { name: "Record with count-in" }).click();
  await page.getByRole("button", { name: "Cancel count-in" }).click();
  await page.getByLabel("Pad recording mode").selectOption("replace");
  await page.getByRole("button", { name: "Record pads", exact: true }).click();
  await page.getByLabel("Kick step 1", { exact: true }).focus();
  await page.keyboard.press("1");
  await page.getByRole("button", { name: "Undo recorded hit" }).click();
  await page.getByRole("button", { name: "Stop pad recording" }).click();
  await page.getByLabel("Pad recording mode").selectOption("overdub");
  await page.getByRole("button", { name: "Record pads", exact: true }).click();
  await page.getByLabel("Kick step 1", { exact: true }).focus();
  await page.keyboard.press("1");
  if (!desktop) {
    await page.evaluate(() => {
      window.otherMidiInput.onmidimessage({ data: Uint8Array.from([0x93, 72, 127]) });
      for (const data of [[0x94, 72, 127], [0x93, 72, 42], [0xa4, 72, 127], [0xa3, 72, 80]])
        window.testMidiInput.onmidimessage({ data: Uint8Array.from(data) });
      window.otherMidiInput.onmidimessage({ data: Uint8Array.from([0xd3, 127]) });
      for (const data of [[0xd3, 95], [0x93, 72, 0], [0xd3, 127]])
        window.testMidiInput.onmidimessage({ data: Uint8Array.from(data) });
    });
    await page.getByRole("button", { name: "Disable MIDI pads" }).click();
    assert.equal(await page.evaluate(() => window.testMidiInput.onmidimessage), null);
  }
  await page.getByRole("button", { name: "Stop pattern", exact: true }).click();
  assert.equal(
    await page
      .getByRole("button", { name: "Record pads", exact: true })
      .getAttribute("aria-pressed"),
    "false",
  );
  await page.getByRole("button", { name: "Save", exact: true }).click();
  if (!desktop) {
    const midiVelocities = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("smallkan.pattern")).velocities[15]
    );
    assert.deepEqual(midiVelocities.filter((level) => level !== 1), [95 / 127]);
  }
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  await page.getByTitle("Beat Lab", { exact: true }).click();
  if (!desktop) {
    await page.getByLabel("MIDI controller").selectOption({ label: "Test pads" });
    await page.getByLabel("MIDI recording offset").filter({ hasText: "50 ms" }).waitFor();
    await page.getByLabel("MIDI target", { exact: true }).selectOption("15");
    await page.getByLabel("MIDI mapping").filter({ hasText: "Note 72 · channel 4" }).waitFor();
    await page.getByRole("button", { name: "Restore default MIDI mapping" }).click();
    await page.getByLabel("MIDI mapping").filter({ hasText: "Default note 51" }).waitFor();
  }
  assert.equal(
    await page
      .getByLabel("Instrument microtiming", { exact: true })
      .inputValue(),
    "-50",
  );
  assert.equal(
    await page
      .getByRole("button", { name: "Record pads", exact: true })
      .getAttribute("aria-pressed"),
    "false",
  );
  await preparationChecks(page);
  await smartPlaylistChecks(page, desktop);
  await queueExchangeChecks(page, desktop);
  assert.deepEqual(errors, []);
  console.log(
    "PASS · deck playback, mode continuity, cue, loop, seek, EQ, crossfade, shortcut focus, pattern edit/save/restore, 16-voice pad bank, shared sequencer, recorded master PCM, import/deduplication, session recovery all eleven interactive lessons, and approved blend cancellation",
  );
}
