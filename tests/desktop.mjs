import { DatabaseSync } from "node:sqlite";
import { _electron as electron } from "playwright";
import { mkdtemp, mkdir, rm, readFile, writeFile, chmod } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { exercise } from "./flows.mjs";
const profile = await mkdtemp(join(tmpdir(), "smallkan-test-"));
const legacy = new DatabaseSync(join(profile, "library.sqlite"));
legacy.exec(
  "CREATE TABLE track(id TEXT PRIMARY KEY,meta TEXT NOT NULL);CREATE TABLE migration_sentinel(value TEXT);INSERT INTO migration_sentinel VALUES('original metadata');PRAGMA user_version=1",
);
legacy.close();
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
    dialog.showSaveDialog = async (_win, options) => ({
      filePath:
        options.title === "Save playlist" ? file + ".playlist.json" : file,
      canceled: false,
    });
  }, exportFile);
  await exercise(page, exportFile);
  if (process.platform === "darwin") await nativeMidiPads(page);
  await playlistExportBoundaryChecks(desktop, page);
  await preparationFailureChecks(page);
  const migrated = new DatabaseSync(join(profile, "library.sqlite"));
  assert.equal(
    migrated.prepare("SELECT value FROM migration_sentinel").get().value,
    "original metadata",
  );
  assert.equal(migrated.prepare("PRAGMA user_version").get().user_version, 2);
  migrated.close();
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

async function nativeMidiPads(page) {
  const { Output } = await import("@julusian/midi");
  const source = new Output();
  try {
    await page.getByTitle("Beat Lab", { exact: true }).click();
    await page.getByRole("button", { name: "Enable MIDI pads" }).click();
    const status = page.getByLabel("MIDI inputs");
    await status.waitFor();
    const initialCount = Number((await status.textContent()).trim().split(" ")[0]);
    source.openVirtualPort("Smallkan MIDI regression");
    await status.filter({ hasText: new RegExp(`^${initialCount + 1} MIDI inputs`) }).waitFor();
    await page.getByLabel("MIDI controller").selectOption({ label: "Smallkan MIDI regression" });
    await page.getByLabel("MIDI target", { exact: true }).selectOption("15");
    await page.getByRole("button", { name: "MIDI Learn", exact: true }).click();
    source.sendMessage([0x94, 73, 99]);
    await page.getByLabel("MIDI mapping").filter({ hasText: "Note 73 · channel 5" }).waitFor();
    for (const [label, statusByte, number, message] of [
      ["Deck A Play", 0x94, 84, "Note 84"],
      ["Deck A Cue", 0x94, 85, "Note 85"],
      ["Deck B Sync", 0x94, 86, "Note 86"],
      ["Crossfader", 0xb4, 8, "CC 8"],
      ["Deck A Volume", 0xb4, 9, "CC 9"],
      ["Deck A Low EQ", 0xb4, 10, "CC 10"],
      ["Deck B Mid EQ", 0xb4, 11, "CC 11"],
      ["Deck B High EQ", 0xb4, 12, "CC 12"],
      ["Deck A Hot Cue 3", 0x94, 87, "Note 87"],
      ["Deck B Loop", 0x94, 88, "Note 88"],
    ]) {
      await page.getByLabel("MIDI target").selectOption({ label });
      await page.getByRole("button", { name: "MIDI Learn", exact: true }).click();
      source.sendMessage([statusByte, number, 64]);
      await page.getByLabel("MIDI mapping").filter({ hasText: message }).waitFor();
    }
    const mappingPath = join(profile, "midi-mapping.json");
    await desktop.evaluate(({ session }, filename) => {
      session.defaultSession.once("will-download", (_event, item) => {
        item.setSavePath(filename);
      });
    }, mappingPath);
    await page.getByRole("button", { name: "Export MIDI profile" }).click();
    const exportDeadline = Date.now() + 5000;
    let exported;
    while (Date.now() < exportDeadline && !exported) {
      exported = await readFile(mappingPath, "utf8").catch(() => null);
      if (!exported) await new Promise((resolve) => setTimeout(resolve, 50));
    }
    assert(exported, "Electron did not save the MIDI mapping download");
    assert.deepEqual(JSON.parse(exported).bindings[15], { channel: 4, note: 73 });
    const exportedProfile = JSON.parse(exported);
    assert.equal(exportedProfile.version, 2);
    assert.deepEqual(exportedProfile.deckBindings[0], { channel: 4, note: 84 });
    assert.deepEqual(exportedProfile.deckBindings[6], { channel: 4, note: 8 });
    await page.getByRole("button", { name: "Remove controller profile" }).click();
    await page.getByLabel("MIDI controller").selectOption({ label: "Smallkan MIDI regression" });
    await page.getByLabel("MIDI target").selectOption("15");
    await page.getByLabel("MIDI mapping file").setInputFiles(mappingPath);
    await page.getByLabel("MIDI mapping").filter({ hasText: "Note 73 · channel 5" }).waitFor();
    await page.reload();
    await page.getByText("Workspace ready", { exact: true }).waitFor();
    await page.getByTitle("Beat Lab", { exact: true }).click();
    await page.getByLabel("MIDI controller").selectOption({ label: "Smallkan MIDI regression" });
    await page.getByLabel("MIDI target", { exact: true }).selectOption("15");
    await page.getByLabel("MIDI mapping").filter({ hasText: "Note 73 · channel 5" }).waitFor();
    await page.getByRole("button", { name: "Enable MIDI pads" }).click();
    await status.filter({ hasText: new RegExp(`^${initialCount + 1} MIDI inputs`) }).waitFor();
    await page.getByRole("button", { name: "Play pattern", exact: true }).click();
    await page.getByRole("button", { name: "Record pads", exact: true }).click();
    source.sendMessage([0x94, 73, 58]);
    source.sendMessage([0xa4, 73, 82]);
    source.sendMessage([0xd4, 103]);
    source.sendMessage([0x94, 73, 0]);
    source.sendMessage([0x84, 73, 127]);
    source.sendMessage([0xd4, 127]);
    await page.getByRole("button", { name: "Undo recorded hit" })
      .and(page.locator(":enabled")).waitFor();
    await page.getByRole("button", { name: "Stop pattern", exact: true }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    const velocities = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("smallkan.pattern")).velocities[15],
    );
    assert.equal(velocities.filter((value) => value === 103 / 127).length, 1);
    assert.equal(velocities.filter((value) => value === 58 / 127).length, 0);
    await page.getByTitle("Mix Studio", { exact: true }).click();
    await page.getByLabel("Load Night Transit into Deck A").click();
    await page.getByLabel("Load Tidal Motion into Deck B").click();
    const tempoB = page.locator("section.deck-B .deck-meta strong");
    await tempoB.filter({ hasText: "122.0" }).waitFor();
    source.sendMessage([0x94, 84, 100]);
    await page.getByLabel("Pause Deck A", { exact: true }).waitFor();
    source.sendMessage([0x94, 86, 100]);
    await tempoB.filter({ hasText: "124.0" }).waitFor();
    source.sendMessage([0xb4, 8, 127]);
    await page.locator('[aria-label="Crossfader"]').filter({ visible: true }).waitFor();
    await page.waitForFunction(() => document.querySelector('[aria-label="Crossfader"]').value === "1");
    source.sendMessage([0xb4, 8, 0]);
    await page.waitForFunction(() => document.querySelector('[aria-label="Crossfader"]').value === "0");
    source.sendMessage([0x94, 85, 100]);
    await page.getByLabel("Play Deck A", { exact: true }).waitFor();
    await page.getByTitle("Channel volume controls").click();
    for (const [cc, input, selector, value] of [
      [9, 0, ".mixer .channel-volume input", "0"],
      [9, 127, ".mixer .channel-volume input", "1"],
      [10, 0, '[aria-label="Deck A low"]', "-24"],
      [10, 64, '[aria-label="Deck A low"]', "0"],
      [11, 127, '[aria-label="Deck B mid"]', "12"],
      [12, 127, '[aria-label="Deck B high"]', "12"],
    ]) {
      source.sendMessage([0xb4, cc, input]);
      await page.waitForFunction(({ selector, value }) =>
        document.querySelector(selector)?.value === value, { selector, value });
    }
    const seek = page.getByLabel("Seek Deck A", { exact: true });
    await seek.fill("12");
    source.sendMessage([0x94, 87, 100]);
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("smallkan.cues.practice-0"))?.[2] === 12);
    await seek.fill("2");
    source.sendMessage([0x94, 87, 100]);
    await page.waitForFunction(() => document.querySelector('[aria-label="Seek Deck A"]').value === "12");
    await page.getByLabel("Lengthen B loop", { exact: true }).click();
    const loop = page.getByLabel("Toggle loop Deck B", { exact: true });
    await loop.filter({ hasText: "8" }).waitFor();
    source.sendMessage([0x94, 88, 100]);
    await loop.and(page.locator(".loop-on")).waitFor();
    source.sendMessage([0x94, 88, 100]);
    await loop.and(page.locator(".loop-on")).waitFor({ state: "detached" });
    source.closePort();
    await status.filter({ hasText: new RegExp(`^${initialCount} MIDI inputs`) }).waitFor();
    await page.getByRole("button", { name: "Disable MIDI pads" }).click();
    assert.equal(await page.evaluate(async () => {
      try {
        await navigator.requestMIDIAccess({ sysex: true });
        return "granted";
      } catch (error) {
        return error.name;
      }
    }), "NotAllowedError");
    console.log("PASS · native Core MIDI connects, records velocity, and detects removal");
  } finally {
    source.destroy();
  }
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
  await page.getByRole("button", { name: "Resume audio",exact:true }).click();
  await page.getByText("Audio clock is advancing",{exact:true}).waitFor();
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

async function preparationFailureChecks(page) {
  const original = await page.evaluate(() =>
    window.localMusic.loadPreparation(),
  );
  const saved = await page.evaluate(async (original) => {
    const data = {
      ...original.data,
      queue: [
        { id: crypto.randomUUID(), trackId: "practice-999" },
        ...original.data.queue,
      ],
    };
    const saved = await window.localMusic.savePreparation(
      data,
      original.revision,
    );
    const conflict = await window.localMusic.savePreparation(
      original.data,
      original.revision,
    );
    if (conflict !== null) throw Error("Stale revision overwrote newer queue");
    let rejected = false;
    try {
      await window.localMusic.savePreparation(
        { ...data, queue: [{ id: "bad", trackId: "../../file" }] },
        saved.revision,
      );
    } catch {
      rejected = true;
    }
    if (!rejected) throw Error("Invalid queue accepted");
    return saved;
  }, original);
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  await page.getByTitle("Music Library", { exact: true }).click();
  await page.getByRole("button", { name: "Queue", exact: true }).click();
  await page
    .getByRole("button", { name: "Load next into Deck A", exact: true })
    .click();
  const retained = await page.evaluate(() =>
    window.localMusic.loadPreparation(),
  );
  assert.deepEqual(retained.data.queue, saved.data.queue);
  await page.evaluate(async (original) => {
    const current = await window.localMusic.loadPreparation();
    await window.localMusic.savePreparation(original.data, current.revision);
  }, original);
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  await page.getByTitle("Music Library", { exact: true }).click();
  console.log(
    "PASS · SQLite legacy upgrade, revision conflicts, invalid IPC data and failed queue load retention",
  );
}

async function playlistExportBoundaryChecks(desktop, page) {
  const invalid = await page.evaluate(async () => {
    for (const text of [
      "{}",
      " ".repeat(1024 * 1024 + 1),
      JSON.stringify({
        format: "smallkan-playlist",
        version: 1,
        playlist: { name: "Paths", trackIds: ["../../media"] },
      }),
    ]) {
      try {
        await window.localMusic.exportPlaylist(text);
        return false;
      } catch {
        /* Expected bounded validation. */
      }
    }
    return true;
  });
  assert.equal(invalid, true);
  await desktop.evaluate(({ dialog }) => {
    dialog.showSaveDialog = async () => ({ canceled: true });
  });
  const result = await page.evaluate(() =>
    window.localMusic.exportPlaylist(
      JSON.stringify({
        format: "smallkan-playlist",
        version: 1,
        playlist: { name: "Cancelled", trackIds: [] },
      }),
    ),
  );
  assert.equal(result, false);
  console.log(
    "PASS · native playlist export rejects malformed/oversized/path input and respects save cancellation",
  );
}
