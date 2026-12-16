import type { Track } from "./types";
type Analysis = Pick<
  Track,
  "bpm" | "key" | "firstBeat" | "confidence" | "analysisVersion"
>;
interface LibraryIPC {
  exportRecording(bytes: Uint8Array, extension: string): Promise<boolean>;
  list(q?: string): Promise<Track[]>;
  read(id: string): Promise<Uint8Array>;
  put(t: Track, bytes: Uint8Array): Promise<void>;
  update(t: Track): Promise<void>;
  analyze(pcm: Uint8Array): Promise<Analysis>;
}
declare global {
  interface Window {
    localMusic?: LibraryIPC;
  }
}
let connection: Promise<IDBDatabase> | undefined;
function database() {
  return (connection ??= new Promise((resolve, reject) => {
    const req = indexedDB.open("smallkan-library", 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("tracks", { keyPath: "id" });
      req.result.createObjectStore("audio");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}
async function read<T>(store: string, key?: string): Promise<T> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const bucket = db.transaction(store).objectStore(store),
      req = key ? bucket.get(key) : bucket.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function store(t: Track, blob?: Blob) {
  const db = await database();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(
      blob ? ["tracks", "audio"] : ["tracks"],
      "readwrite",
    );
    tx.objectStore("tracks").put(t);
    if (blob) tx.objectStore("audio").put(blob, t.id);
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}
export async function localTracks(q = "") {
  if (window.localMusic) return window.localMusic.list(q);
  return (await read<Track[]>("tracks")).filter((t) =>
    [t.title, t.artist, t.genre]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
}
export async function bytesFor(t: Track) {
  if (t.source === "practice") {
    const res = await fetch(t.url!);
    if (!res.ok) throw Error("Practice audio missing");
    return res.arrayBuffer();
  }
  if (window.localMusic)
    return new Uint8Array(await window.localMusic.read(t.id)).buffer;
  const blob = await read<Blob>("audio", t.id);
  if (!blob) throw Error("Local audio is missing");
  return blob.arrayBuffer();
}
export async function updateTrack(t: Track) {
  if (t.source === "local") {
    if (window.localMusic) await window.localMusic.update(t);
    else await store(t);
  }
}
export async function importFile(
  file: File,
  ctx: AudioContext,
  existing: Track[],
  publish: (t: Track) => void,
) {
  if (file.size > 100 * 1024 * 1024 || !file.size)
    throw Error("Choose a nonempty audio file under 100 MB");
  const bytes = await file.arrayBuffer(),
    hash = await crypto.subtle.digest("SHA-256", bytes);
  const id = Array.from(new Uint8Array(hash), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
  if (existing.some((t) => t.id === id)) return "Already in your library";
  const { parseBlob } = await import("music-metadata");
  const tags = await parseBlob(file, { skipCovers: true }).catch(() => null);
  if ((tags?.format.duration ?? 0) > 1200)
    throw Error("This draft supports tracks up to 20 minutes");
  const buffer = await ctx.decodeAudioData(bytes.slice(0));
  if (buffer.duration > 1200)
    throw Error("This draft supports tracks up to 20 minutes");
  const t: Track = {
    id,
    title: (tags?.common.title || file.name.replace(/\.[^.]+$/, "")).slice(
      0,
      512,
    ),
    artist: (tags?.common.artist || "Local artist").slice(0, 512),
    genre: (tags?.common.genre?.[0] || "—").slice(0, 512),
    bpm: null,
    key: null,
    firstBeat: null,
    duration: buffer.duration,
    status: "Running",
    source: "local",
  };
  if (window.localMusic) await window.localMusic.put(t, new Uint8Array(bytes));
  else await store(t, file);
  publish(t);
  let result: Partial<Track> = { status: "Unavailable" };
  try {
    const offline = new OfflineAudioContext(
        1,
        Math.max(1, Math.floor(Math.min(90, buffer.duration) * 11025)),
        11025,
      ),
      src = offline.createBufferSource();
    src.buffer = buffer;
    src.connect(offline.destination);
    src.start();
    const pcm = (await offline.startRendering()).getChannelData(0).slice();
    const analysis = window.localMusic
      ? await window.localMusic.analyze(new Uint8Array(pcm.buffer))
      : await estimateInWorker(pcm);
    result = {
      ...analysis,
      status: analysis.bpm || analysis.key ? "Estimated" : "Unavailable",
    };
  } catch {
    /* Mixing remains available with manual metadata. */
  }
  const current = (await localTracks()).find((row) => row.id === id);
  if (current?.status !== "Manual") {
    const done = { ...t, ...result };
    await updateTrack(done);
    publish(done);
  }
  return "Added " + t.title;
}
function estimateInWorker(pcm: Float32Array<ArrayBuffer>) {
  return new Promise<Analysis>((resolve, reject) => {
    const worker = new Worker(
      new URL("./estimate.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.onmessage = (e) => {
      worker.terminate();
      resolve(e.data);
    };
    worker.onerror = (e) => {
      worker.terminate();
      reject(Error(e.message));
    };
    worker.postMessage(pcm, [pcm.buffer]);
  });
}
