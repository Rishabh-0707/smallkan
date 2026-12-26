import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parsePlaylistText } from "../packages/music-library/playlist-text.mjs";
const wav = fileURLToPath(new URL("../public/practice/0.wav", import.meta.url));
export async function queueExchangeChecks(page, desktop) {
  await page.getByTitle("Music Library", { exact: true }).click();
  const upload = async (text, name) =>
    page.getByTestId("playlist-import").setInputFiles({
      name,
      mimeType: "text/plain",
      buffer: Buffer.from(text),
    });
  await upload(
    "#EXTM3U\n#PLAYLIST:External set\n../media/0.wav\n#SMALLKAN-ID:practice-1\nsmallkan:track:practice-1\n",
    "external.m3u",
  );
  await page
    .getByRole("button", { name: "Resolve playlist audio", exact: true })
    .waitFor();
  await page.getByTestId("playlist-media").setInputFiles(wav);
  await page
    .getByRole("button", { name: "Resolve playlist audio", exact: true })
    .waitFor({ state: "detached" });
  assert.equal(
    await page
      .getByLabel("Playlist", { exact: true })
      .locator("option:checked")
      .textContent(),
    "External set",
  );
  assert.deepEqual(
    await page.locator("tbody .table-track b").allTextContents(),
    ["0", "Tidal Motion"],
  );
  for (const format of ["m3u", "pls"]) {
    await page
      .getByLabel("Playlist export format", { exact: true })
      .selectOption(format);
    let text;
    if (desktop) {
      await page
        .getByRole("button", { name: "Export playlist", exact: true })
        .click();
      const until = Date.now() + 10000;
      while (Date.now() < until) {
        text = await readFile(desktop + ".playlist.json", "utf8").catch(
          () => "",
        );
        if (text.startsWith(format === "m3u" ? "#EXTM3U" : "[playlist]")) break;
        await page.waitForTimeout(50);
      }
    } else {
      const downloading = page.waitForEvent("download");
      await page
        .getByRole("button", { name: "Export playlist", exact: true })
        .click();
      text = await readFile(await (await downloading).path(), "utf8");
    }
    const parsed = parsePlaylistText(text, format);
    assert.equal(parsed.entries.length, 2);
    assert.equal(parsed.entries[1].id, "practice-1");
    if (desktop) {
      assert(parsed.entries.every((e) => e.reference.startsWith("file:")));
      for (const entry of parsed.entries)
        assert((await readFile(fileURLToPath(entry.reference))).byteLength > 0);
    }
    await upload(text, "roundtrip." + (format === "m3u" ? "m3u8" : "pls"));
    await page.getByText("Playlist imported", { exact: true }).waitFor();
    assert.equal(await page.locator("tbody tr").count(), 2);
  }
  await page.getByRole("button", { name: "All tracks", exact: true }).click();
  await page
    .getByLabel("Load Night Transit into Deck A", { exact: true })
    .click();
  await page.getByLabel("Queue Tidal Motion", { exact: true }).click();
  await page.getByRole("button", { name: "Queue", exact: true }).click();
  // Remove the previous milestone's leftover entry so the head is deterministic.
  const remove = page.getByLabel("Remove Night Transit from collection", {
    exact: true,
  });
  if (await remove.count()) await remove.click();
  await page
    .getByLabel("Automatic queue progression", { exact: true })
    .selectOption("A");
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await page.getByLabel("Play Deck A", { exact: true }).click();
  const seek = page.getByLabel("Seek Deck A", { exact: true });
  await seek.evaluate((input) => {
    const set = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set;
    set.call(input, String(Number(input.max) - 0.25));
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.waitForFunction(() =>
    document
      .querySelector("section.deck-A")
      ?.textContent.includes("Tidal Motion"),
  );
  await page.getByLabel("Pause Deck A", { exact: true }).waitFor();
  await page.getByLabel("Pause Deck A", { exact: true }).click();
  await page.getByRole("button", { name: "Queue", exact: true }).click();
  assert.equal(
    await page
      .getByLabel("Remove Tidal Motion from collection", { exact: true })
      .count(),
    0,
  );
  if (!desktop) {
    await page.getByRole("button", { name: "All tracks", exact: true }).click();
    await page.getByLabel("Queue Night Transit", { exact: true }).click();
    await page.getByRole("button", { name: "Queue", exact: true }).click();
    await page
      .getByLabel("Automatic queue progression", { exact: true })
      .selectOption("A");
    let release, hit, done;
    const blocked = new Promise((r) => (release = r)),
      requested = new Promise((r) => (hit = r)),
      completed = new Promise((r) => (done = r));
    await page.route("**/practice/0.wav", async (route) => {
      hit();
      await blocked;
      await route.continue();
      done();
    });
    await page.getByLabel("Play Deck A", { exact: true }).click();
    await page.getByLabel("Seek Deck A", { exact: true }).evaluate((input) => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set.call(input, String(Number(input.max) - 0.25));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await requested;
    await page.getByLabel("Play Deck A", { exact: true }).click();
    release();
    await completed;
    await page.unroute("**/practice/0.wav");
    await page.waitForFunction(() =>
      [...document.querySelectorAll("button")].some(
        (b) => b.textContent.trim() === "Load next into Deck A" && !b.disabled,
      ),
    );
    assert.equal(
      await page
        .getByLabel("Automatic queue progression", { exact: true })
        .inputValue(),
      "off",
    );
    assert.equal(
      await page
        .getByLabel("Remove Night Transit from collection", { exact: true })
        .count(),
      1,
    );
    assert(
      (await page.locator("section.deck-A").textContent()).includes(
        "Tidal Motion",
      ),
    );
    await page.getByLabel("Pause Deck A", { exact: true }).click();
    await page
      .getByLabel("Remove Night Transit from collection", { exact: true })
      .click();
    console.log(
      "PASS · manual playback during delayed automatic decode retains the queue head and prevents late replacement",
    );
  }
  await page.getByRole("button", { name: "All tracks", exact: true }).click();
  await page.getByLabel("Queue Night Transit", { exact: true }).click();
  await page.getByLabel("Queue Tidal Motion", { exact: true }).click();
  await page.getByRole("button", { name: "Queue", exact: true }).click();
  await page.getByLabel("Queue handoff", { exact: true }).selectOption("2");
  const phrases = page.getByLabel("Align 4-bar phrases", { exact: true });
  assert.equal(await phrases.isChecked(), false);
  await phrases.check();
  const level = page.getByLabel("Experience level", { exact: true });
  const previousLevel = await level.inputValue();
  await level.selectOption("Intermediate");
  await page.getByLabel("Follow master Deck A", { exact: true }).click();
  const lockA = page.getByLabel("Key lock Deck A", { exact: true });
  await lockA.click();
  await page.locator('[aria-label="Key lock Deck A"][aria-pressed="true"]').waitFor();
  await page.getByLabel("Play Deck A", { exact: true }).click();
  // Seeking takes manual ownership, so rearm only after positioning near the end.
  await page.getByLabel("Seek Deck A", { exact: true }).evaluate((input) => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(input, String(Number(input.max) - 4));
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page
    .getByLabel("Automatic queue progression", { exact: true })
    .selectOption("A");
  await page.getByLabel("Pause Deck B", { exact: true }).waitFor();
  await page.waitForFunction(() =>
    document.querySelector('[aria-label="Automatic queue progression"]').value === "B",
  );
  for (const label of ["Follow master Deck B", "Key lock Deck B"])
    assert.equal(await page.getByLabel(label, { exact: true }).getAttribute("aria-pressed"), "true");
  assert(Number(await page.getByLabel("Seek Deck B", { exact: true }).inputValue()) > 4);
  await page
    .getByLabel("Automatic queue progression", { exact: true })
    .selectOption("off");
  await page.getByLabel("Pause Deck B", { exact: true }).click();
  assert(
    (await page.locator("section.deck-B").textContent()).includes(
      "Night Transit",
    ),
  );
  assert.equal(
    await page
      .getByLabel("Remove Night Transit from collection", { exact: true })
      .count(),
    0,
  );
  await page.getByLabel("Remove Tidal Motion from collection", { exact: true }).click();
  console.log(
    "PASS · phrase-aligned preloaded crossfade preserves tempo following and key lock, alternates decks and consumes the exact head",
  );
  await level.selectOption(previousLevel);
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  await page.getByTitle("Music Library", { exact: true }).click();
  await page.getByRole("button", { name: "Queue", exact: true }).click();
  assert.equal(
    await page
      .getByLabel("Automatic queue progression", { exact: true })
      .inputValue(),
    "off",
  );
  await page.getByRole("button", { name: "All tracks", exact: true }).click();
  console.log(
    "PASS · explicit external-media resolution, native/browser M3U/PLS export/import, natural-end queue autoplay, consumption and restart-off behavior",
  );
}
