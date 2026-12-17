import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { exercise } from "./flows.mjs";
const dir = resolve("dist");
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".wav": "audio/wav",
  ".json": "application/json",
  ".png": "image/png",
};
const server = createServer(async (req, res) => {
  const name = decodeURIComponent(
    new URL(req.url, "http://localhost").pathname,
  );
  const path = resolve(dir, "." + (name === "/" ? "/index.html" : name));
  if (!path.startsWith(dir + sep)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const bytes = await readFile(path);
    res
      .writeHead(200, {
        "Content-Type": mime[extname(path)] ?? "application/octet-stream",
      })
      .end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r, j) => server.once("error", j).listen(0, "127.0.0.1", r));
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const origin = "http://127.0.0.1:" + server.address().port;
  await page.goto(origin + "/practice/catalog.json");
  await page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("smallkan-library", 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("tracks", { keyPath: "id" });
        request.result.createObjectStore("audio");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction("audio", "readwrite");
      tx.objectStore("audio").put(
        new Blob(["original audio"]),
        "migration-sentinel",
      );
      tx.oncomplete = resolve;
      tx.onerror = reject;
    });
    db.close();
  });
  await page.goto(origin);
  await exercise(page);
  const preserved = await page.evaluate(async () => {
    const db = await new Promise((resolve) => {
      const r = indexedDB.open("smallkan-library", 2);
      r.onsuccess = () => resolve(r.result);
    });
    const blob = await new Promise((resolve) => {
      const r = db
        .transaction("audio")
        .objectStore("audio")
        .get("migration-sentinel");
      r.onsuccess = () => resolve(r.result);
    });
    db.close();
    return blob.text();
  });
  if (preserved !== "original audio")
    throw Error("Legacy audio lost during migration");
  console.log(
    "PASS · IndexedDB version-one upgrade preserves original audio blobs",
  );
} finally {
  await browser?.close();
  await new Promise((r) => server.close(r));
}
