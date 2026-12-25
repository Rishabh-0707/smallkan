export const maxPadSampleBytes = 8 * 1024 * 1024;
export const maxPadSampleSeconds = 10;

export interface SavedPadSample {
  voice: number;
  name: string;
  wav: Blob;
  start: number;
  end: number;
}

export function validatePadWav(bytes: ArrayBuffer) {
  if (bytes.byteLength < 44 || bytes.byteLength > maxPadSampleBytes)
    throw Error("Use a WAV file up to 8 MiB");
  const wav = new DataView(bytes);
  const end = wav.getUint32(4, true) + 8;
  if (
    wav.getUint32(0) !== 0x52494646 ||
    wav.getUint32(8) !== 0x57415645 ||
    end > bytes.byteLength
  )
    throw Error("Invalid WAV header");
  let format = 0,
    channels = 0,
    rate = 0,
    frame = 0,
    bits = 0,
    data = 0;
  for (let cursor = 12; cursor + 8 <= end;) {
    const id = wav.getUint32(cursor);
    const size = wav.getUint32(cursor + 4, true);
    const start = cursor + 8;
    if (start + size > end) throw Error("Truncated WAV chunk");
    if (id === 0x666d7420) {
      if (size < 16 || format) throw Error("Invalid WAV format chunk");
      format = wav.getUint16(start, true);
      channels = wav.getUint16(start + 2, true);
      rate = wav.getUint32(start + 4, true);
      frame = wav.getUint16(start + 12, true);
      bits = wav.getUint16(start + 14, true);
      if (
        format === 0xfffe &&
        size >= 40 &&
        wav.getUint16(start + 16, true) >= 22 &&
        wav.getUint32(start + 28, true) === 0x00100000 &&
        wav.getUint32(start + 32) === 0x800000aa &&
        wav.getUint32(start + 36) === 0x00389b71
      )
        format = wav.getUint32(start + 24, true);
    } else if (id === 0x64617461) {
      if (data || !size) throw Error("Invalid WAV audio chunk");
      data = size;
    }
    cursor = start + size + (size % 2);
  }
  if (
    (format !== 1 && format !== 3) ||
    !(format === 3 ? bits === 32 : [8, 16, 24, 32].includes(bits)) ||
    (channels !== 1 && channels !== 2) ||
    rate < 8000 ||
    rate > 96000 ||
    frame !== (channels * bits) / 8 ||
    !data ||
    data % frame
  )
    throw Error("Use a mono or stereo PCM or 32-bit float WAV at 8–96 kHz");
  if (data / frame / rate > maxPadSampleSeconds)
    throw Error("Pad samples can be up to 10 seconds long");
}

export function trimPadBuffer(
  ctx: BaseAudioContext,
  buffer: AudioBuffer,
  start: number,
  end: number,
) {
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end > buffer.duration ||
    start >= end
  )
    throw Error("Set trim start and end within the sample");
  const first = Math.round(start * buffer.sampleRate);
  const last = Math.round(end * buffer.sampleRate);
  if (last <= first) throw Error("Trim must leave at least one audio frame");
  if (first === 0 && last === buffer.length) return buffer;
  const trim = ctx.createBuffer(
    buffer.numberOfChannels,
    last - first,
    buffer.sampleRate,
  );
  for (let channel = 0; channel < buffer.numberOfChannels; channel++)
    trim
      .getChannelData(channel)
      .set(buffer.getChannelData(channel).subarray(first, last));
  return trim;
}

let database: Promise<IDBDatabase> | undefined;
function sampleDatabase() {
  return (database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("smallkan-pad-samples", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("pads", { keyPath: "voice" });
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

export async function savedPadSamples() {
  const db = await sampleDatabase();
  return new Promise<SavedPadSample[]>((resolve, reject) => {
    const request = db
      .transaction("pads")
      .objectStore("pads")
      .getAll(undefined, 16);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function storePadSample(
  voice: number,
  sample: SavedPadSample | null,
) {
  const db = await sampleDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction("pads", "readwrite");
    const store = transaction.objectStore("pads");
    if (sample) store.put(sample);
    else store.delete(voice);
    transaction.oncomplete = () => resolve();
    transaction.onabort = transaction.onerror = () =>
      reject(transaction.error ?? Error("Could not save pad sample"));
  });
}
