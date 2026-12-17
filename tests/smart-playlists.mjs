import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
export async function smartPlaylistChecks(page, desktop) {
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await page.getByLabel("Play Deck A", { exact: true }).click();
  await page.getByTitle("Music Library", { exact: true }).click();
  const rows = page.locator("tbody tr");
  const upload = async (text) =>
    page.getByTestId("playlist-import").setInputFiles({
      name: "set.json",
      mimeType: "application/json",
      buffer: Buffer.from(text),
    });
  const plain = JSON.stringify({
    format: "smallkan-playlist",
    version: 1,
    playlist: {
      name: "Exchange set",
      trackIds: ["practice-0", "practice-999"],
    },
  });
  await upload(plain);
  await page
    .getByText("Unavailable track · practice-999", { exact: false })
    .waitFor();
  const firstId = await page
    .getByLabel("Playlist", { exact: true })
    .inputValue();
  const output = async () => {
    if (desktop) {
      await page
        .getByRole("button", { name: "Export playlist", exact: true })
        .click();
      await page.getByText("Playlist exported", { exact: true }).waitFor();
      return readFile(desktop + ".playlist.json", "utf8");
    }
    const downloading = page.waitForEvent("download");
    await page
      .getByRole("button", { name: "Export playlist", exact: true })
      .click();
    const download = await downloading;
    return readFile(await download.path(), "utf8");
  };
  const exported = await output();
  assert.deepEqual(JSON.parse(exported), JSON.parse(plain));
  await upload(exported);
  await page.waitForFunction(
    (id) => document.querySelector('[aria-label="Playlist"]').value !== id,
    firstId,
  );
  assert.equal(
    await page
      .getByLabel("Playlist", { exact: true })
      .locator("option")
      .filter({ hasText: "Exchange set" })
      .count(),
    2,
  );
  const selected = await page
    .getByLabel("Playlist", { exact: true })
    .inputValue();
  await upload('{"format":"smallkan-playlist","version":999,"playlist":{}}');
  await page
    .getByText("Unsupported or invalid smallkan playlist", { exact: true })
    .waitFor();
  assert.equal(
    await page.getByLabel("Playlist", { exact: true }).inputValue(),
    selected,
  );
  if (!desktop) await page.context().setOffline(true);
  await page.getByLabel("Playlist name", { exact: true }).fill("Live house");
  await page
    .getByRole("button", { name: "Create smart playlist", exact: true })
    .click();
  await page.getByLabel("Smart genre", { exact: true }).fill("hOuSe");
  await page.getByLabel("Smart minimum BPM", { exact: true }).fill("121");
  await page.getByLabel("Smart maximum BPM", { exact: true }).fill("125");
  await page
    .getByLabel("Smart source", { exact: true })
    .selectOption("practice");
  await page.getByLabel("Smart order", { exact: true }).selectOption("title");
  await page.getByRole("button", { name: "Save rules", exact: true }).click();
  await page.waitForFunction(
    () => document.querySelectorAll("tbody tr").length === 2,
  );
  assert.deepEqual(await rows.locator(".table-track b").allTextContents(), [
    "Night Transit",
    "Tidal Motion",
  ]);
  await page.screenshot({
    path: "test-results/smart-playlist.png",
    fullPage: true,
  });
  await page.getByLabel("Smart favorites only", { exact: true }).check();
  await page.getByRole("button", { name: "Save rules", exact: true }).click();
  await page.waitForFunction(
    () => document.querySelectorAll("tbody tr").length === 0,
  );
  await page.getByRole("button", { name: "All tracks", exact: true }).click();
  await rows
    .filter({ hasText: "Night Transit" })
    .getByTitle("Add favorite", { exact: true })
    .click();
  await page
    .getByLabel("Playlist", { exact: true })
    .selectOption({ label: "Live house" });
  assert.deepEqual(await rows.locator(".table-track b").allTextContents(), [
    "Night Transit",
  ]);
  assert.equal(
    await page.getByLabel("Move up Night Transit", { exact: true }).count(),
    0,
  );
  const smartOutput = await output();
  assert.equal(JSON.parse(smartOutput).playlist.rules.favoritesOnly, true);
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await page.getByLabel("Pause Deck A", { exact: true }).click();
  await page.getByTitle("Music Library", { exact: true }).click();
  if (!desktop) await page.context().setOffline(false);
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  await page.getByTitle("Music Library", { exact: true }).click();
  await page
    .getByLabel("Playlist", { exact: true })
    .selectOption({ label: "Live house" });
  assert.deepEqual(await rows.locator(".table-track b").allTextContents(), [
    "Night Transit",
  ]);
  await rows.getByTitle("Remove favorite", { exact: true }).click();
  await page.waitForFunction(
    () => document.querySelectorAll("tbody tr").length === 0,
  );
  await upload(smartOutput);
  await page.waitForFunction(
    () =>
      document.querySelectorAll('[aria-label="Playlist"] option').length === 5,
  );
  assert.equal(
    await page.getByLabel("Smart minimum BPM", { exact: true }).inputValue(),
    "121",
  );
  await page.getByRole("button", { name: "All tracks", exact: true }).click();
  console.log(
    "PASS · smart rules, live favorite updates, persistence, manual/smart JSON export/import, fresh identities, missing references and invalid-file rejection",
  );
}
