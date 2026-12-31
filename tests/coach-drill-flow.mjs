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

export async function verifyCoachFinal(browser, url) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  try {
    await page.goto(url);
    await page.getByText("Workspace ready", { exact: true }).waitFor();
    const coach = page.getByRole("region", { name: "DJ Coach" });
    const button = (name) => coach.getByRole("button", { name, exact: true });
    const fader = page.getByLabel("Crossfader", { exact: true });
    const inLow = page.getByLabel("Deck B low", { exact: true });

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
    await button("Show tempo controls").click();
    if (await button("Hear both decks").isVisible())
      await button("Hear both decks").click();
    const tempo = page.getByLabel("Tempo Deck B", { exact: true });
    for (let step = 0; step < 16; step++) await tempo.press("ArrowRight");
    assert.equal(Number(await tempo.inputValue()), 1.016);
    // Match the fixtures (A at 124 BPM, B at 122 BPM) through the regular seek UI.
    await page.getByLabel("Seek Deck B", { exact: true }).evaluate((input) => {
      const a = document.querySelector('[aria-label="Seek Deck A"]');
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set;
      setValue.call(input, String((Number(a.value) * 124) / 122));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await button("Start four-beat check").click();
    await button("Review beatmatch").click();
    await button("Set crossfader to A").click();
    await button("Set phrase target and capture EQ").click();
    await coach.getByText(/The kicks stayed close/).waitFor();
    await inLow.press("Home");
    await fader.scrollIntoViewIfNeeded();
    await coach.getByText(/· [01] beats away/).waitFor();
    await moveFader(fader, 0.35);
    await coach.getByText(/Incoming bass cut observed/).waitFor();
    await moveFader(fader, 0.67);
    await page.getByLabel("Deck A low", { exact: true }).press("Home");
    await inLow.press("End");
    for (let db = 0; db < 12; db++) await inLow.press("ArrowLeft");
    await coach.getByText(/Bass handoff observed/).waitFor();
    await coach
      .getByText(/· (?:[5-9]|[1-9][0-9]+) beats into the fade/)
      .waitFor();
    await fader.press("End");
    for (const label of ["Beatmatching", "Phrase timing", "EQ handoff"])
      await coach.getByText(`${label} · Passed.`, { exact: false }).waitFor();
    await coach
      .getByText("Final challenge score · 3 / 3", { exact: true })
      .waitFor();

    await page.reload();
    const final = coach
      .getByRole("listitem")
      .filter({
        has: page.getByRole("button", {
          name: "Final mix challenge",
          exact: true,
        }),
      });
    await final
      .getByText("Final challenge · Best 3 / 3 · 1 attempt", { exact: true })
      .waitFor();
    await final.getByText("Last review", { exact: true }).click();
    await final.getByText("Latest score · 3 / 3", { exact: true }).waitFor();
    await final.getByText(/EQ handoff · Passed/).waitFor();
    console.log(
      "PASS · Final Coach mix scored all three skills and restored the score and feedback after reload.",
    );
  } finally {
    await page.close();
  }
}
