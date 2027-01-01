import { coachWavLimit } from "../audio-engine/coach-wav";

export const coachLoopNameLimit = 60;
const loopLimit = 20;
const libraryBytes = 96 * 1024 * 1024;
const storeName = "loops";

export interface SavedCoachLoop {
  id: string;
  name: string;
  createdAt: number;
  duration: number;
  wav: Blob;
}

let database: Promise<IDBDatabase> | undefined;
function loopDatabase() {
  return (database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("smallkan-coach-loops", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(storeName, { keyPath: "id" });
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        database = undefined;
      };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  }).catch((error) => {
    database = undefined;
    throw error;
  }));
}

function validLoop(value: unknown): value is SavedCoachLoop {
  const entry = value as Partial<SavedCoachLoop> | null;
  return (
    !!entry &&
    typeof entry.id === "string" &&
    typeof entry.name === "string" &&
    entry.name.length > 0 &&
    entry.name.length <= coachLoopNameLimit &&
    Number.isFinite(entry.createdAt) &&
    typeof entry.duration === "number" &&
    Number.isFinite(entry.duration) &&
    entry.duration > 0 &&
    entry.wav instanceof Blob &&
    entry.wav.type === "audio/wav" &&
    entry.wav.size > 44 &&
    entry.wav.size <= coachWavLimit
  );
}

export async function listCoachLoops() {
  const db = await loopDatabase();
  return new Promise<SavedCoachLoop[]>((resolve, reject) => {
    const request = db
      .transaction(storeName)
      .objectStore(storeName)
      .getAll(undefined, loopLimit);
    request.onsuccess = () =>
      resolve(
        request.result
          .filter(validLoop)
          .sort((a, b) => b.createdAt - a.createdAt),
      );
    request.onerror = () => reject(request.error);
  });
}

export async function storeCoachLoop(loop: SavedCoachLoop) {
  if (!validLoop(loop))
    throw Error("Enter a name and select a loop with audio.");
  await addLoops([loop]);
}

async function addLoops(loops: SavedCoachLoop[]) {
  const db = await loopDatabase();
  return new Promise<number>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const existing = store.getAll(undefined, loopLimit);
    let added = 0;
    let failure: Error | undefined;
    existing.onsuccess = () => {
      const ids = new Set(existing.result.map((entry) => entry.id));
      const incoming = loops.filter((loop) => !ids.has(loop.id));
      added = incoming.length;
      const bytes = existing.result
        .concat(incoming)
        .filter(validLoop)
        .reduce((sum, entry) => sum + entry.wav.size, 0);
      if (existing.result.length + added > loopLimit || bytes > libraryBytes) {
        failure = Error(
          "Saved loop storage is full. Download and remove a loop to make room.",
        );
        transaction.abort();
      } else for (const entry of incoming) store.add(entry);
    };
    transaction.oncomplete = () => resolve(added);
    transaction.onabort = () =>
      reject(failure ?? transaction.error ?? Error("Could not save the loop."));
  });
}

export async function removeCoachLoop(id: string) {
  const db = await loopDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    transaction.objectStore(storeName).delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onabort = () =>
      reject(transaction.error ?? Error("Could not remove the loop."));
  });
}

export function coachLoopFilename(name: string) {
  const filename = name
    .replace(/[^\p{L}\p{N}_ -]+/gu, "-")
    .trim()
    .replace(/^-+|-+$/g, "")
    .trim();
  return `smallkan-${filename || "review-loop"}.wav`;
}

// A length-prefixed UTF-8 manifest followed by each original WAV, in order.
const manifestLimit = 32 * 1024;
const format = "smallkan-coach-loops-v1";

async function checksum(wav: Blob) {
  const digest = await crypto.subtle.digest("SHA-256", await wav.arrayBuffer());
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function exportCoachLoops(loops: SavedCoachLoop[]) {
  const entries = [];
  for (const { id, name, createdAt, wav } of loops)
    entries.push({
      id,
      name,
      createdAt,
      size: wav.size,
      checksum: await checksum(wav),
    });
  const manifest = new TextEncoder().encode(
    JSON.stringify({ format, entries }),
  );
  const length = new DataView(new ArrayBuffer(4));
  length.setUint32(0, manifest.length, true);
  return new Blob([length.buffer, manifest, ...loops.map((loop) => loop.wav)], {
    type: "application/octet-stream",
  });
}

async function loopDuration(wav: Blob) {
  const header = new DataView(await wav.slice(0, 44).arrayBuffer());
  const channels = header.getUint16(22, true);
  const rate = header.getUint32(24, true);
  const stride = channels * 2;
  if (
    header.getUint32(0) !== 0x52494646 ||
    header.getUint32(4, true) !== wav.size - 8 ||
    header.getUint32(8) !== 0x57415645 ||
    header.getUint32(12) !== 0x666d7420 ||
    header.getUint32(16, true) !== 16 ||
    header.getUint16(20, true) !== 1 ||
    (channels !== 1 && channels !== 2) ||
    rate < 8000 ||
    rate > 192000 ||
    header.getUint32(28, true) !== rate * stride ||
    header.getUint16(32, true) !== stride ||
    header.getUint16(34, true) !== 16 ||
    header.getUint32(36) !== 0x64617461 ||
    header.getUint32(40, true) !== wav.size - 44 ||
    (wav.size - 44) % stride
  )
    throw Error("Invalid WAV in loop backup.");
  return (wav.size - 44) / stride / rate;
}

export async function readCoachBackup(file: Blob) {
  const invalid = Error("Choose a valid Smallkan review loop backup.");
  if (file.size < 5 || file.size > libraryBytes + manifestLimit + 4)
    throw invalid;
  const size = new DataView(await file.slice(0, 4).arrayBuffer()).getUint32(
    0,
    true,
  );
  if (!size || size > manifestLimit || size + 4 >= file.size) throw invalid;
  let manifest;
  try {
    manifest = JSON.parse(await file.slice(4, 4 + size).text());
  } catch {
    throw invalid;
  }
  if (
    manifest?.format !== format ||
    !Array.isArray(manifest.entries) ||
    !manifest.entries.length ||
    manifest.entries.length > loopLimit
  )
    throw invalid;
  let offset = 4 + size;
  const loops: SavedCoachLoop[] = [];
  for (const entry of manifest.entries) {
    if (
      !entry ||
      typeof entry.id !== "string" ||
      !/^[a-f0-9-]{36}$/i.test(entry.id) ||
      loops.some((loop) => loop.id === entry.id) ||
      typeof entry.name !== "string" ||
      !entry.name.trim() ||
      entry.name.length > coachLoopNameLimit ||
      !Number.isSafeInteger(entry.createdAt) ||
      entry.createdAt <= 0 ||
      !Number.isSafeInteger(entry.size) ||
      entry.size <= 44 ||
      entry.size > coachWavLimit ||
      offset + entry.size > file.size
    )
      throw invalid;
    const wav = new Blob(
      [await file.slice(offset, offset + entry.size).arrayBuffer()],
      { type: "audio/wav" },
    );
    offset += entry.size;
    const duration = await loopDuration(wav);
    if (duration > 61 || (await checksum(wav)) !== entry.checksum)
      throw invalid;
    loops.push({
      id: entry.id,
      name: entry.name,
      createdAt: entry.createdAt,
      duration,
      wav,
    });
  }
  if (offset !== file.size) throw invalid;
  return loops;
}

export async function importCoachLoops(file: Blob) {
  const loops = await readCoachBackup(file);
  const added = await addLoops(loops);
  return { added, skipped: loops.length - added };
}
