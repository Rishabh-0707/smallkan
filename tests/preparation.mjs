import assert from "node:assert/strict";
export async function preparationChecks(page) {
  await page.getByTitle("Music Library", { exact: true }).click();
  await page.getByLabel("Playlist name", { exact: true }).fill("Opening set");
  await page
    .getByRole("button", { name: "Create playlist", exact: true })
    .click();
  await page.getByRole("button", { name: "All tracks", exact: true }).click();
  const rows = page.locator("tbody tr");
  const titles = await rows.locator(".table-track b").allTextContents();
  for (const title of titles.slice(0, 2)) {
    await page
      .getByLabel(`Add ${title} to playlist`, { exact: true })
      .selectOption({ label: "Opening set" });
    await page.getByLabel(`Queue ${title}`, { exact: true }).click();
  }
  await page
    .getByLabel("Playlist", { exact: true })
    .selectOption({ label: "Opening set" });
  await page.getByLabel(`Move up ${titles[1]}`, { exact: true }).click();
  await page.waitForFunction(
    (title) =>
      document.querySelector("tbody .table-track b")?.textContent === title,
    titles[1],
  );
  await page.getByLabel("Playlist name", { exact: true }).fill("Warmup set");
  await page
    .getByRole("button", { name: "Rename playlist", exact: true })
    .click();
  await page.getByRole("button", { name: "Queue", exact: true }).click();
  await page.getByLabel(`Move up ${titles[1]}`, { exact: true }).click();
  await page.waitForFunction(
    (title) =>
      document.querySelector("tbody .table-track b")?.textContent === title,
    titles[1],
  );
  await page
    .getByRole("button", { name: "Load next into Deck B", exact: true })
    .click();
  await page
    .getByLabel(`Remove ${titles[1]} from collection`, { exact: true })
    .waitFor({ state: "detached" });
  assert.equal(await rows.count(), 1);
  await page.getByTitle("Mix Studio", { exact: true }).click();
  await page.getByLabel("Play Deck B", { exact: true }).click();
  await page.getByLabel("Pause Deck B", { exact: true }).click();
  await page
    .getByRole("button", { name: "Recently played", exact: true })
    .click();
  await page.waitForFunction(
    (title) =>
      document.querySelector("tbody .table-track b")?.textContent === title,
    titles[1],
  );
  await page.reload();
  await page.getByText("Workspace ready", { exact: true }).waitFor();
  await page.getByTitle("Music Library", { exact: true }).click();
  await page
    .getByLabel("Playlist", { exact: true })
    .selectOption({ label: "Warmup set" });
  assert.deepEqual(await rows.locator(".table-track b").allTextContents(), [
    titles[1],
    titles[0],
  ]);
  await page.getByRole("button", { name: "Queue", exact: true }).click();
  assert.deepEqual(await rows.locator(".table-track b").allTextContents(), [
    titles[0],
  ]);
  await page
    .getByRole("button", { name: "Recently played", exact: true })
    .click();
  assert.equal(
    await rows.locator(".table-track b").first().textContent(),
    titles[1],
  );
  await page
    .getByLabel("Playlist", { exact: true })
    .selectOption({ label: "Warmup set" });
  await page
    .getByRole("button", { name: "Delete playlist", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Rename playlist", exact: true })
    .waitFor({ state: "detached" });
  await page.getByRole("button", { name: "All tracks", exact: true }).click();
  console.log(
    "PASS · playlist create/add/reorder/rename/delete, queue load/consume, real playback history and restart persistence",
  );
}
