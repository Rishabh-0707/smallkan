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
  const db = await loopDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const existing = store.getAll(undefined, loopLimit);
    let failure: Error | undefined;
    existing.onsuccess = () => {
      const bytes = existing.result
        .filter(validLoop)
        .reduce((sum, entry) => sum + entry.wav.size, 0);
      if (
        existing.result.length >= loopLimit ||
        bytes + loop.wav.size > libraryBytes
      ) {
        failure = Error(
          "Saved loop storage is full. Download and remove a loop to make room.",
        );
        transaction.abort();
      } else store.add(loop);
    };
    transaction.oncomplete = () => resolve();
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
