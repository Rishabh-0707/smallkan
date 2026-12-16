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
let metadataQueue: Promise<unknown> = Promise.resolve();
export function mutateTrack(
  id: string,
  change: (current: Track) => Track,
): Promise<Track> {
  const task = metadataQueue.then(async () => {
    const current = (await localTracks()).find((t) => t.id === id);
    if (!current) throw Error("Track is missing");
    const next = change(current);
    await updateTrack(next);
    return next;
  });
  metadataQueue = task.catch(() => {});
  return task;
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
  await retryAnalysis(t, ctx, publish, buffer);
  return "Added " + t.title;
}
let analysisQueue: Promise<void> = Promise.resolve();
const queued = new Set<string>();
export function retryAnalysis(
  track: Track,
  ctx: AudioContext,
  publish: (t: Track) => void,
  decoded?: AudioBuffer,
): Promise<void> {
  if (queued.has(track.id)) return Promise.resolve();
  queued.add(track.id);
  const pending = mutateTrack(track.id, (current) => ({
    ...current,
    job: { state: "PENDING", attempts: current.job?.attempts ?? 0 },
  })).then(publish);
  const execute = async () => {
    await pending;
    let current = (await localTracks()).find((t) => t.id === track.id);
    if (!current) throw Error("Track is missing");
    current = await mutateTrack(track.id, (latest) => ({
      ...latest,
      job: { state: "RUNNING", attempts: (latest.job?.attempts ?? 0) + 1 },
    }));
    publish(current);
    try {
      const buffer =
        decoded ?? (await ctx.decodeAudioData(await bytesFor(current)));
      const offline = new OfflineAudioContext(
        1,
        Math.max(1, Math.floor(Math.min(90, buffer.duration) * 11025)),
        11025,
      );
      const source = offline.createBufferSource();
      source.buffer = buffer;
      source.connect(offline.destination);
      source.start();
      const pcm = (await offline.startRendering()).getChannelData(0).slice();
      const analysis = window.localMusic
        ? await window.localMusic.analyze(new Uint8Array(pcm.buffer))
        : await estimateInWorker(pcm);
      const done = await mutateTrack(track.id, (latest) => ({
        ...latest,
        ...(latest.status === "Manual" ? {} : analysis),
        status:
          latest.status === "Manual"
            ? "Manual"
            : analysis.bpm || analysis.key
              ? "Estimated"
              : "Unavailable",
        job: { state: "COMPLETED", attempts: current!.job!.attempts },
      }));
      publish(done);
    } catch (error) {
      const failed = await mutateTrack(track.id, (latest) => ({
        ...latest,
        status: latest.status === "Running" ? "Unavailable" : latest.status,
        job: {
          state: "FAILED",
          attempts: current!.job!.attempts,
          error: (error instanceof Error ? error.message : String(error)).slice(
            0,
            256,
          ),
        },
      }));
      publish(failed);
    }
  };
  const run = analysisQueue.then(execute);
  analysisQueue = run.catch(() => {});
  return run.finally(() => queued.delete(track.id));
}
export async function recoverAnalysisJobs() {
  const tracks = await localTracks();
  for (const t of tracks) {
    if (
      t.status === "Running" ||
      t.job?.state === "RUNNING" ||
      t.job?.state === "PENDING"
    ) {
      t.status = t.status === "Running" ? "Unavailable" : t.status;
      t.job = {
        state: "FAILED",
        attempts: t.job?.attempts ?? 0,
        error: "Analysis interrupted. Retry to resume.",
      };
      await updateTrack(t);
    }
  }
  return tracks;
}

function estimateInWorker(pcm: Float32Array<ArrayBuffer>) {
  return new Promise<Analysis>((resolve, reject) => {
    const worker = new Worker(
      new URL("./estimate.worker.ts", import.meta.url),
      { type: "module" },
    );
    const timeout = setTimeout(() => {
      worker.terminate();
      reject(Error("Analysis timed out. Retry the job."));
    }, 45000);
    worker.onmessage = (e) => {
      clearTimeout(timeout);
      worker.terminate();
      resolve(e.data);
    };
    worker.onerror = (e) => {
      clearTimeout(timeout);
      worker.terminate();
      reject(Error(e.message));
    };
    worker.postMessage(pcm, [pcm.buffer]);
  });
}
