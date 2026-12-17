import type { Preparation, PreparationSnapshot } from "./preparation-types";
import type { Track } from "./types";
type Analysis = Pick<
  Track,
  | "bpm"
  | "key"
  | "firstBeat"
  | "confidence"
  | "analysisVersion"
  | "tempoChanges"
  | "analyzedSeconds"
>;
interface LibraryIPC {
  exportPlaylist(
    text: string,
    format?: "json" | "m3u" | "pls",
  ): Promise<boolean>;
  loadPreparation(): Promise<PreparationSnapshot>;
  savePreparation(
    data: Preparation,
    revision: number,
  ): Promise<PreparationSnapshot | null>;
  exportRecording(bytes: Uint8Array, extension: string): Promise<boolean>;
  list(q?: string): Promise<Track[]>;
  read(id: string): Promise<Uint8Array>;
  put(t: Track, bytes: Uint8Array): Promise<void>;
  update(t: Track): Promise<void>;
  analyze(pcm: Uint8Array, requestId: string): Promise<Analysis>;
  cancelAnalysis(requestId: string): Promise<void>;
}
declare global {
  interface Window {
    localMusic?: LibraryIPC;
  }
}
let connection: Promise<IDBDatabase> | undefined;
export function database() {
  return (connection ??= new Promise((resolve, reject) => {
    const req = indexedDB.open("smallkan-library", 2);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains("tracks"))
        req.result.createObjectStore("tracks", { keyPath: "id" });
      if (!req.result.objectStoreNames.contains("audio"))
        req.result.createObjectStore("audio");
      if (!req.result.objectStoreNames.contains("preparation"))
        req.result.createObjectStore("preparation");
    };
    req.onblocked = () =>
      reject(Error("Close older smallkan tabs to upgrade the local library"));
    req.onsuccess = () => {
      req.result.onversionchange = () => {
        req.result.close();
        connection = undefined;
      };
      resolve(req.result);
    };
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
const jobs = new Map<
  string,
  { controller: AbortController; requestId: string }
>();
const cancelled = () => new DOMException("Analysis cancelled", "AbortError");
export async function cancelAnalysis(
  trackId: string,
  publish: (track: Track) => void,
) {
  const job = jobs.get(trackId);
  if (!job) return;
  job.controller.abort();
  await window.localMusic?.cancelAnalysis(job.requestId);
  const track = await mutateTrack(trackId, (current) => ({
    ...current,
    status: current.status === "Running" ? "Unavailable" : current.status,
    job: { state: "CANCELLED", attempts: current.job?.attempts ?? 0 },
  }));
  publish(track);
  if (jobs.get(trackId) === job) jobs.delete(trackId);
}
function waitForRetry(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(cancelled());
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, ms);
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) abort();
  });
}
export function retryAnalysis(
  track: Track,
  ctx: AudioContext,
  publish: (t: Track) => void,
  decoded?: AudioBuffer,
): Promise<void> {
  if (jobs.has(track.id)) return Promise.resolve();
  const job = {
    controller: new AbortController(),
    requestId: crypto.randomUUID(),
  };
  jobs.set(track.id, job);
  const signal = job.controller.signal;
  const pending = mutateTrack(track.id, (current) => ({
    ...current,
    job: { state: "PENDING", attempts: current.job?.attempts ?? 0 },
  })).then(publish);
  // Observe a failed pending write while a preceding queued job is still running.
  void pending.catch(() => {});
  const execute = async () => {
    await pending;
    if (signal.aborted) return;
    let pcm: Float32Array<ArrayBuffer> | undefined;
    for (let attempt = 0; attempt < 3; attempt++) {
      if (signal.aborted) return;
      const current = await mutateTrack(track.id, (latest) => {
        if (signal.aborted) return latest;
        return {
          ...latest,
          job: { state: "RUNNING", attempts: (latest.job?.attempts ?? 0) + 1 },
        };
      });
      if (signal.aborted) return;
      publish(current);
      try {
        if (!pcm) {
          const buffer =
            decoded ?? (await ctx.decodeAudioData(await bytesFor(current)));
          if (signal.aborted) throw cancelled();
          const offline = new OfflineAudioContext(
            1,
            Math.max(1, Math.floor(Math.min(90, buffer.duration) * 11025)),
            11025,
          );
          const source = offline.createBufferSource();
          source.buffer = buffer;
          source.connect(offline.destination);
          source.start();
          pcm = (await offline.startRendering()).getChannelData(0).slice();
        }
        if (signal.aborted) throw cancelled();
        const analysis = window.localMusic
          ? await window.localMusic.analyze(
              new Uint8Array(pcm.buffer),
              job.requestId,
            )
          : await estimateInWorker(pcm.slice(), signal);
        const done = await mutateTrack(track.id, (latest) => {
          if (signal.aborted) return latest;
          return {
            ...latest,
            ...(latest.status === "Manual" ? {} : analysis),
            status:
              latest.status === "Manual"
                ? "Manual"
                : analysis.bpm || analysis.key
                  ? "Estimated"
                  : "Unavailable",
            job: { state: "COMPLETED", attempts: latest.job?.attempts ?? 0 },
          };
        });
        if (!signal.aborted) publish(done);
        return;
      } catch (error) {
        if (signal.aborted) return;
        const delay = 1000 * 2 ** attempt;
        const retry = !!pcm && attempt < 2;
        const failed = await mutateTrack(track.id, (latest) => {
          if (signal.aborted) return latest;
          return {
            ...latest,
            status: latest.status === "Running" ? "Unavailable" : latest.status,
            job: {
              state: retry ? "RETRY_WAIT" : "FAILED",
              attempts: latest.job?.attempts ?? 0,
              error: (error instanceof Error
                ? error.message
                : String(error)
              ).slice(0, 256),
              nextRetryAt: retry ? Date.now() + delay : undefined,
            },
          };
        });
        if (signal.aborted) return;
        publish(failed);
        if (!retry) return;
        try {
          await waitForRetry(delay, signal);
        } catch {
          return;
        }
      }
    }
  };
  const run = analysisQueue.then(execute);
  analysisQueue = run.catch(() => {});
  return run.finally(() => {
    if (!signal.aborted && jobs.get(track.id) === job) jobs.delete(track.id);
  });
}
export async function recoverAnalysisJobs() {
  const tracks = await localTracks();
  for (const t of tracks) {
    if (
      t.status === "Running" ||
      t.job?.state === "RUNNING" ||
      t.job?.state === "PENDING" ||
      t.job?.state === "RETRY_WAIT"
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

function estimateInWorker(pcm: Float32Array<ArrayBuffer>, signal: AbortSignal) {
  return new Promise<Analysis>((resolve, reject) => {
    const worker = new Worker(
      new URL("./estimate.worker.ts", import.meta.url),
      { type: "module" },
    );
    const finish = () => {
      clearTimeout(timeout);
      signal.removeEventListener("abort", abort);
      worker.terminate();
    };
    const abort = () => {
      finish();
      reject(cancelled());
    };
    const timeout = setTimeout(() => {
      finish();
      reject(Error("Analysis timed out. Retry the job."));
    }, 45000);
    worker.onmessage = (e) => {
      finish();
      resolve(e.data);
    };
    worker.onerror = (e) => {
      finish();
      reject(Error(e.message));
    };
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) {
      abort();
      return;
    }
    worker.postMessage(pcm, [pcm.buffer]);
  });
}
