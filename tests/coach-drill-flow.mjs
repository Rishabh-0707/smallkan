import assert from "node:assert/strict";

async function moveFader(fader, position) {
  await fader.scrollIntoViewIfNeeded();
  const box = await fader.boundingBox();
  if (!box) throw Error("The crossfader must be visible during the rehearsal");
  await fader.click({
    position: { x: box.width * position, y: box.height / 2 },
  });
}

export async function verifyCoachDrills(browser, url) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  try {
    await page.goto(url);
    await page.getByText("Workspace ready", { exact: true }).waitFor();
    const coach = page.getByRole("region", { name: "DJ Coach" });
    const button = (name) => coach.getByRole("button", { name, exact: true });
    const fader = page.getByLabel("Crossfader", { exact: true });

    await button("Beatmatching by ear").click();
    await button("Start the first deck").click();
    await page
      .getByRole("button", { name: "Pause Deck A", exact: true })
      .waitFor();
    await button("Start the incoming deck").click();
    await page
      .getByRole("button", { name: "Pause Deck B", exact: true })
      .waitFor();
    await page
      .locator("section.deck-B")
      .getByRole("button", { name: "Sync", exact: true })
      .click();
    await button("Start four-beat check").click();
    await button("Review beatmatch").click();
    await coach.getByText(/Sync or Follow master was used/).waitFor();
    await coach.getByText("Try another pass", { exact: true }).waitFor();
    await button("End practice").click();

    await button("Phrase timing").click();
    await button("Set crossfader to A").click();
    await button("Set phrase target").click();
    await fader.scrollIntoViewIfNeeded();
    await coach.getByText(/· [01] beats away/).waitFor();
    await moveFader(fader, 0.35);
    await coach
      .getByText(/· (?:[4-9]|[1-9][0-9]+) beats into the fade/)
      .waitFor();
    await fader.press("End");
    await coach.getByText("Drill passed", { exact: true }).waitFor();
    await coach.getByText(/You opened the fader/).waitFor();
    await button("End practice").click();
    await button("EQ handoffs").click();
    await button("Set crossfader to A").click();
    await button("Capture starting EQ").click();
    const inLow = page.getByLabel("Deck B low", { exact: true });
    await inLow.press("Home");
    await moveFader(fader, 0.4);
    await coach
      .getByText("Incoming bass cut observed.", { exact: true })
      .waitFor();
    await moveFader(fader, 0.67);
    await page.getByLabel("Deck A low", { exact: true }).press("Home");
    await inLow.press("End");
    for (let db = 0; db < 12; db++) await inLow.press("ArrowLeft");
    assert.equal(Number(await inLow.inputValue()), 0);
    await coach.getByText(/Bass handoff observed/).waitFor();
    await coach
      .getByText(/^(?:[4-9]|[1-9][0-9]+) beats into the fade$/)
      .waitFor();
    await fader.press("End");
    await coach.getByText("Drill passed", { exact: true }).waitFor();

    await page.reload();
    const path = coach.getByRole("list", { name: "DJ Coach practice path" });
    await path.getByText("Beginner · In progress", { exact: true }).waitFor();
    await path.getByText("Intermediate · 1 passed", { exact: true }).waitFor();
    await path.getByText("Advanced · 1 passed", { exact: true }).waitFor();
    const eq = path.getByRole("listitem").filter({
      has: page.getByRole("button", { name: "EQ handoffs", exact: true }),
    });
    await eq.getByText("Last review", { exact: true }).click();
    await eq.getByText(/You lowered Deck A’s bass/).waitFor();
    console.log(
      "PASS · Coach drill path checks by-ear work, phrase timing, EQ sequence and saved feedback.",
    );
  } finally {
    await page.close();
  }
}

export async function verifyCoachFinal(browser, url, reopenContext) {
  let context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  try {
    await page.addInitScript(() => {
      const start = AudioBufferSourceNode.prototype.start;
      window.reviewLoopSources = [];
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.loop) window.reviewLoopSources.push(this);
        return start.apply(this, args);
      };
    });
    await page.goto(url);
    await page.getByText("Workspace ready", { exact: true }).waitFor();
    const coach = page.getByRole("region", { name: "DJ Coach" });
    const button = (name) => coach.getByRole("button", { name, exact: true });
    const fader = page.getByLabel("Crossfader", { exact: true });
    const inLow = page.getByLabel("Deck B low", { exact: true });

    async function mix(withEq, withDrift = false) {
      await button("Final mix challenge").click();
      for (const [deck, name] of [
        ["A", "Start the first deck"],
        ["B", "Start the incoming deck"],
      ]) {
        await button(name).click();
        await page
          .getByRole("button", { name: `Pause Deck ${deck}`, exact: true })
          .waitFor();
      }
      if (await button("Show tempo controls").isVisible())
        await button("Show tempo controls").click();
      if (await button("Hear both decks").isVisible())
        await button("Hear both decks").click();
      const tempo = page.getByLabel("Tempo Deck B", { exact: true });
      const steps = withDrift ? 6 : 16;
      for (let step = 0; step < steps; step++) await tempo.press("ArrowRight");
      assert.equal(Number(await tempo.inputValue()), withDrift ? 1.006 : 1.016);
      // Align the fixtures through the regular seek UI, or deliberately cue B late.
      await page
        .getByLabel("Seek Deck B", { exact: true })
        .evaluate((input, withDrift) => {
          const a = document.querySelector('[aria-label="Seek Deck A"]');
          const setValue = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            "value",
          ).set;
          setValue.call(
            input,
            String((Number(a.value) * 124) / 122 - (withDrift ? 0.09 : 0)),
          );
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }, withDrift);
      await button("Start four-beat check").click();
      await button("Review beatmatch").click();
      await button("Set crossfader to A").click();
      await button("Set phrase target and capture EQ").click();
      if (!withDrift) await coach.getByText(/The kicks stayed close/).waitFor();
      if (withEq) await inLow.press("Home");
      await fader.scrollIntoViewIfNeeded();
      await coach.getByText(/· [01] beats away/).waitFor();
      await moveFader(fader, 0.35);
      if (withEq) {
        await coach.getByText(/Incoming bass cut observed/).waitFor();
        await moveFader(fader, 0.67);
        await page.getByLabel("Deck A low", { exact: true }).press("Home");
        await inLow.press("End");
        for (let db = 0; db < 12; db++) await inLow.press("ArrowLeft");
        await coach.getByText(/Bass handoff observed/).waitFor();
      }
      await coach
        .getByText(/· (?:[5-9]|[1-9][0-9]+) beats into the fade/)
        .waitFor();
      await fader.press("End");
      for (const label of [
        "Phrase timing",
        ...(!withDrift ? ["Beatmatching"] : []),
        ...(withEq ? ["EQ handoff"] : []),
      ])
        await coach.getByText(`${label} · Passed.`, { exact: false }).waitFor();
      await coach
        .getByText(
          `Final challenge score · ${1 + Number(withEq) + Number(!withDrift)} / 3`,
          {
            exact: true,
          },
        )
        .waitFor();
    }

    const suggested = button("Practice EQ handoffs");
    await mix(false);
    const timeline = coach.getByRole("region", { name: "Mix review timeline" });
    await timeline
      .getByText("Bass swap wasn’t detected during the fade.", { exact: true })
      .waitFor();
    const replayBass = button("Replay bass handoff");
    await replayBass.waitFor();
    assert.equal(await replayBass.isDisabled(), true);
    for (const deck of ["A", "B"]) {
      await page
        .getByRole("button", { name: `Pause Deck ${deck}`, exact: true })
        .click();
      await page
        .getByRole("button", { name: `Play Deck ${deck}`, exact: true })
        .waitFor();
    }
    const pausedPositions = await Promise.all(
      ["A", "B"].map((deck) =>
        page.getByLabel(`Seek Deck ${deck}`, { exact: true }).inputValue(),
      ),
    );
    await replayBass.click();
    await button("Stop replay").click();
    await button("Replay beat alignment").click();
    await button("Stop replay").waitFor();
    await button("Stop replay").waitFor({ state: "hidden" });
    const cursor = page.getByRole("slider", {
      name: "Timeline replay position",
    });
    const plot = timeline.locator(".coach-timeline-plot");
    await plot.scrollIntoViewIfNeeded();
    const chart = await plot.boundingBox();
    const box = await timeline.locator(".coach-replay-coverage").boundingBox();
    assert.ok(chart && box && box.width > 0);
    await plot.click({
      position: { x: box.x - chart.x + box.width * 0.65, y: box.height / 2 },
    });
    await button("Stop replay").waitFor();
    assert.ok(Number(await cursor.inputValue()) > 0);
    await cursor.press("ArrowLeft");
    const dragBeat = async (from, to) => {
      const coverage = await timeline
        .locator(".coach-replay-coverage")
        .boundingBox();
      assert.ok(coverage);
      const y = coverage.y + coverage.height / 2;
      await page.mouse.move(coverage.x + from * coverage.width, y);
      await page.mouse.down();
      await page.mouse.move(coverage.x + to * coverage.width, y, { steps: 8 });
      await page.mouse.up();
    };
    await dragBeat(0.18, 0.78);
    await button("Loop selection").click();
    await timeline
      .getByText("Looping review excerpt", { exact: true })
      .waitFor();
    const loopSource = () =>
      page.evaluate(() =>
        window.reviewLoopSources.map(({ loopStart, loopEnd }) => [
          loopStart,
          loopEnd,
        ]),
      );
    const initial = (await loopSource()).at(-1);
    const sourceCount = (await loopSource()).length;
    await dragBeat(0.18, 0.3);
    await dragBeat(0.78, 0.67);
    const updated = await loopSource();
    assert.equal(updated.length, sourceCount);
    assert.ok(updated.at(-1)[0] > initial[0]);
    assert.ok(updated.at(-1)[1] < initial[1]);
    await page
      .getByRole("slider", { name: "Loop end", exact: true })
      .press("ArrowRight");
    assert.ok((await loopSource()).at(-1)[1] > updated.at(-1)[1]);
    await timeline
      .getByRole("textbox", { name: "Loop name" })
      .fill("Bass handoff review");
    await button("Save loop").click();
    await timeline
      .getByText("Saved Bass handoff review.", { exact: true })
      .waitFor();
    // An excerpt is at most four seconds. Playback should still be active after that.
    await page.waitForTimeout(4300);
    assert.equal(await button("Stop replay").isVisible(), true);
    await button("Stop replay").click();
    await button("Stop replay").waitFor({ state: "hidden" });
    assert.deepEqual(
      await Promise.all(
        ["A", "B"].map((deck) =>
          page.getByLabel(`Seek Deck ${deck}`, { exact: true }).inputValue(),
        ),
      ),
      pausedPositions,
    );
    for (const deck of ["A", "B"])
      assert.ok(
        await page
          .getByRole("button", { name: `Play Deck ${deck}`, exact: true })
          .isVisible(),
      );
    await suggested.waitFor();
    await coach
      .getByText("You missed this skill in 1 of 1 scored mix.", { exact: true })
      .waitFor();
    await page.reload();
    await page.getByText("Workspace ready", { exact: true }).waitFor();
    await mix(true);
    await timeline.getByText(/^Fader opened · Deck A beat /).waitFor();
    await timeline.getByText(/^Peak drift · /).waitFor();
    await timeline.getByText(/^Bass swapped · /).waitFor();
    assert.equal(await button("Replay bass handoff").count(), 0);
    await coach
      .getByText("Previous final mix · 2 / 3", { exact: true })
      .waitFor();
    await coach
      .getByText("Newly passed · EQ handoffs", { exact: true })
      .waitFor();

    await page.reload();
    const final = coach.getByRole("listitem").filter({
      has: page.getByRole("button", {
        name: "Final mix challenge",
        exact: true,
      }),
    });
    await final
      .getByText("Final challenge · Best 3 / 3 · 2 attempts", { exact: true })
      .waitFor();
    await final.getByText("Last review", { exact: true }).click();
    await final.getByText("Latest score · 3 / 3", { exact: true }).waitFor();
    await final.getByText(/EQ handoff · Passed/).waitFor();
    await timeline.getByText(/^Bass swapped · /).waitFor();
    await button("Scores").click();
    const scores = coach.getByRole("list", { name: "Final challenge scores" });
    const rows = scores.locator(":scope > li");
    assert.equal(await rows.count(), 2);
    await rows.nth(0).getByText("3 / 3", { exact: true }).waitFor();
    await rows.nth(1).getByText("2 / 3", { exact: true }).waitFor();
    await rows
      .nth(1)
      .getByText("EQ handoffs · Missed", { exact: true })
      .waitFor();
    await coach
      .getByText("You missed this skill in 1 of 2 scored mixes.", {
        exact: true,
      })
      .waitFor();
    await suggested.click();
    await coach
      .getByRole("button", { name: "End practice", exact: true })
      .waitFor();
    await coach.getByText("EQ handoffs", { exact: true }).waitFor();
    const resetFader = button("Set crossfader to A");
    await resetFader.or(button("Start the first deck")).waitFor();
    if (await resetFader.isVisible()) await resetFader.click();
    await button("Start the first deck").click();
    await button("Start the incoming deck").click();
    await button("Capture starting EQ").click();
    // A rushed fade produces feedback and should still offer a retake.
    await fader.press("End");
    await coach.getByText("Try another pass", { exact: true }).waitFor();
    await button("Retake final mix").click();
    await coach
      .getByText("1 of 2 · Beatmatch by ear", { exact: true })
      .waitFor();

    await page.reload();
    await page.getByText("Workspace ready", { exact: true }).waitFor();
    await mix(true, true);
    const replayDrift = button("Replay beat drift");
    await replayDrift.waitFor();
    for (const deck of ["A", "B"])
      await page
        .getByRole("button", { name: `Pause Deck ${deck}`, exact: true })
        .click();
    await replayDrift.click();
    await button("Stop replay").click();
    await page.close();

    if (reopenContext) context = await reopenContext(context);
    const reopened = await context.newPage();
    await reopened.goto(url);
    await reopened.getByText("Workspace ready", { exact: true }).waitFor();
    const savedCoach = reopened.getByRole("region", { name: "DJ Coach" });
    await savedCoach
      .getByRole("button", { name: "Loops", exact: true })
      .click();
    await savedCoach
      .getByText("Saved review loops (1)", { exact: true })
      .waitFor();
    const saved = savedCoach
      .getByRole("listitem")
      .filter({ hasText: "Bass handoff review" });
    await saved.getByRole("button", { name: "Repeat saved loop" }).click();
    await savedCoach.getByRole("button", { name: "Stop replay" }).click();
    const downloadReady = reopened.waitForEvent("download");
    await saved.getByRole("button", { name: "Download WAV" }).click();
    const download = await downloadReady;
    assert.equal(
      download.suggestedFilename(),
      "smallkan-Bass handoff review.wav",
    );
    const chunks = [];
    for await (const chunk of await download.createReadStream())
      chunks.push(chunk);
    const wav = Buffer.concat(chunks);
    assert.equal(wav.toString("ascii", 0, 4), "RIFF");
    assert.equal(wav.toString("ascii", 8, 12), "WAVE");
    assert.equal(wav.readUInt32LE(40), wav.length - 44);
    assert.ok(
      wav.subarray(44).some((byte) => byte !== 0),
      "The downloaded loop must contain mix audio",
    );
    const backupReady = reopened.waitForEvent("download");
    await savedCoach.getByRole("button", { name: "Export all" }).click();
    const backup = await backupReady;
    const backupBytes = [];
    for await (const chunk of await backup.createReadStream())
      backupBytes.push(chunk);
    const file = {
      name: backup.suggestedFilename(),
      mimeType: "application/octet-stream",
      buffer: Buffer.concat(backupBytes),
    };
    const importFile = savedCoach.getByLabel("Loop backup file");
    await importFile.setInputFiles(file);
    await savedCoach.getByText("Imported 0 · Skipped 1 duplicates").waitFor();
    await saved.getByRole("button", { name: "Remove", exact: true }).click();
    await saved.getByRole("button", { name: "Cancel removal" }).click();
    await saved.getByRole("button", { name: "Download WAV" }).waitFor();
    await saved.getByRole("button", { name: "Remove", exact: true }).click();
    await saved.getByRole("button", { name: "Confirm removal" }).click();
    await savedCoach
      .getByText("Removed Bass handoff review.", { exact: true })
      .waitFor();
    await saved.waitFor({ state: "detached" });
    await importFile.setInputFiles(file);
    await savedCoach.getByText("Imported 1 · Skipped 0 duplicates").waitFor();
    await reopened.reload();
    await savedCoach
      .getByRole("button", { name: "Loops", exact: true })
      .click();
    const restoredReady = reopened.waitForEvent("download");
    await saved.getByRole("button", { name: "Download WAV" }).click();
    const restored = await restoredReady;
    const restoredBytes = [];
    for await (const chunk of await restored.createReadStream())
      restoredBytes.push(chunk);
    assert.ok(Buffer.concat(restoredBytes).equals(wav));
    await saved.getByRole("button", { name: "Repeat saved loop" }).click();
    await savedCoach.getByRole("button", { name: "Stop replay" }).click();
    console.log(
      "PASS · DJ Coach edited a running loop, exported and restored a named loop, skipped duplicates and verified identical WAV bytes.",
    );
  } finally {
    await context.close();
  }
}
