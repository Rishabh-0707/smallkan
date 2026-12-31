import assert from "node:assert/strict";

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
    const moveFader = async (position) => {
      await fader.scrollIntoViewIfNeeded();
      const box = await fader.boundingBox();
      if (!box)
        throw Error("The crossfader must be visible during the rehearsal");
      await fader.click({
        position: { x: box.width * position, y: box.height / 2 },
      });
    };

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
    await moveFader(0.35);
    await coach.getByText(/· (?:[4-9]|[1-9][0-9]+) beats into the fade/).waitFor();
    await fader.press("End");
    await coach.getByText("Drill passed", { exact: true }).waitFor();
    await coach.getByText(/You opened the fader/).waitFor();
    await button("End practice").click();
    await button("EQ handoffs").click();
    await button("Set crossfader to A").click();
    await button("Capture starting EQ").click();
    const inLow = page.getByLabel("Deck B low", { exact: true });
    await inLow.press("Home");
    await moveFader(0.4);
    await coach
      .getByText("Incoming bass cut observed.", { exact: true })
      .waitFor();
    await moveFader(0.67);
    await page.getByLabel("Deck A low", { exact: true }).press("Home");
    await inLow.press("End");
    for (let db = 0; db < 12; db++) await inLow.press("ArrowLeft");
    assert.equal(Number(await inLow.inputValue()), 0);
    await coach.getByText(/Bass handoff observed/).waitFor();
    await coach.getByText(/^(?:[4-9]|[1-9][0-9]+) beats into the fade$/).waitFor();
    await fader.press("End");
    await coach.getByText("Drill passed", { exact: true }).waitFor();

    await page.reload();
    const path = coach.getByRole("list", { name: "DJ Coach practice path" });
    await path.getByText("Beginner · In progress", { exact: true }).waitFor();
    await path.getByText("Intermediate · 1 passed", { exact: true }).waitFor();
    await path.getByText("Advanced · 1 passed", { exact: true }).waitFor();
    const eq = path
      .getByRole("listitem")
      .filter({ has: page.getByRole("button", { name: "EQ handoffs", exact: true }) });
    await eq.getByText("Last review", { exact: true }).click();
    await eq.getByText(/You lowered Deck A’s bass/).waitFor();
    console.log(
      "PASS · Coach drill path checks by-ear work, phrase timing, EQ sequence and saved feedback.",
    );
  } finally {
    await page.close();
  }
}
