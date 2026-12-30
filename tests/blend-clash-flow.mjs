import assert from "node:assert/strict";

function fixture(cleanTail) {
  const sampleRate = 8000,
    samples = sampleRate * 44;
  const wav = Buffer.alloc(44 + samples * 2);
  Buffer.from(
    "524946460000000057415645666d74201000000001000100401f0000803e0000020010006461746100000000",
    "hex",
  ).copy(wav);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) {
    const time = i / sampleRate;
    const overlap = cleanTail ? Math.max(0, Math.min(1, (18 - time) / 2)) : 1;
    const voice =
      (0.02 + 0.17 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 4 * time)) ** 2) *
      Math.sin(2 * Math.PI * 800 * time);
    const bass = 0.13 * Math.sin(2 * Math.PI * 85 * time);
    const clean = 0.16 * Math.sin(2 * Math.PI * 2700 * time);
    wav.writeInt16LE(
      Math.round((overlap * (voice + bass) + (1 - overlap) * clean) * 32760),
      44 + i * 2,
    );
  }
  return wav;
}

export async function verifyBlendClashes(browser, url, finish = false) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  try {
    await page.route("**/practice/0.wav", (route) =>
      route.fulfill({ contentType: "audio/wav", body: fixture(false) }),
    );
    await page.route("**/practice/1.wav", (route) =>
      route.fulfill({ contentType: "audio/wav", body: fixture(true) }),
    );
    await page.addInitScript(() => {
      window.lowRamps = [];
      const create = AudioContext.prototype.createBiquadFilter;
      AudioContext.prototype.createBiquadFilter = function () {
        const filter = create.call(this);
        const ramp = filter.gain.linearRampToValueAtTime.bind(filter.gain);
        filter.gain.linearRampToValueAtTime = (value, time) => {
          if (filter.type === "lowshelf") window.lowRamps.push({ value, time });
          return ramp(value, time);
        };
        return filter;
      };
    });
    await page.goto(url);
    await page.getByText("Workspace ready", { exact: true }).waitFor();
    await page.getByLabel("Crossfader", { exact: true }).press("Home");
    await page
      .getByRole("button", { name: "Play Deck A", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Review blend with Deck B", exact: true })
      .click();
    const review = page.getByRole("dialog");
    const findings = review.getByRole("region", { name: "Blend clash check" });
    await findings
      .getByText("Possible vocal overlap.", { exact: true })
      .waitFor();
    await findings.getByText("Bass clash risk.", { exact: true }).waitFor();
    const incoming = review.locator(".blend-cues > div").nth(1);
    const original = await incoming.innerText();
    await findings
      .getByRole("button", { name: "Try cleaner cues", exact: true })
      .click();
    assert.notEqual(await incoming.innerText(), original);
    await findings
      .getByRole("button", { name: "Use original cues", exact: true })
      .click();
    assert.equal(await incoming.innerText(), original);
    await findings
      .getByRole("checkbox", { name: /Cut Deck B lows by 6 dB/ })
      .check();
    await review
      .getByRole("button", { name: "Preview blend", exact: true })
      .click();
    await page.waitForFunction(() => window.lowRamps.length === 2);
    const preview = await page.evaluate(() =>
      window.lowRamps.map(({ value }) => value),
    );
    assert.deepEqual(preview, [-6, 0]);
    await review
      .getByRole("button", { name: "Stop preview", exact: true })
      .click();
    await review
      .getByRole("button", { name: "Approve and schedule blend", exact: true })
      .click();
    await page.getByText(/Blend scheduled · Deck B/).waitFor();
    const approved = await page.evaluate(() =>
      window.lowRamps.slice(2).map(({ value }) => value),
    );
    assert.deepEqual(approved, [-6, 0]);
    const lowEQ = page.getByLabel("Deck B low", { exact: true });
    assert.equal(Number(await lowEQ.inputValue()), 0);
    if (finish) {
      await page
        .getByText("Transition complete · Deck B is live", { exact: true })
        .waitFor({ timeout: 55000 });
      await page
        .getByRole("button", { name: "Pause Deck B", exact: true })
        .waitFor();
      assert.equal(Number(await lowEQ.inputValue()), 0);
    } else {
      await page
        .getByRole("button", { name: "Cancel blend", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Play Deck B", exact: true })
        .waitFor();
    }
    console.log(
      "PASS · Vocal and bass warnings, reversible cleaner cues, and matching temporary preview and live EQ",
    );
  } finally {
    await page.close();
  }
}
