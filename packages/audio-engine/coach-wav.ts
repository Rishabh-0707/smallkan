export const coachWavLimit = 24 * 1024 * 1024;

export function encodeCoachWav(
  buffer: Pick<
    AudioBuffer,
    "sampleRate" | "numberOfChannels" | "length" | "getChannelData"
  >,
  start: number,
  duration: number,
) {
  const rate = buffer.sampleRate;
  const channels = buffer.numberOfChannels;
  const first = Math.max(0, Math.round(start * rate));
  const last = Math.min(buffer.length, Math.round((start + duration) * rate));
  const frames = last - first;
  const stride = channels * 2;
  const size = frames * stride;
  if (
    !Number.isSafeInteger(size) ||
    size <= 0 ||
    size + 44 > coachWavLimit ||
    (channels !== 1 && channels !== 2)
  )
    throw Error("This loop is too large or has no audio to save.");

  const bytes = new ArrayBuffer(44 + size);
  const view = new DataView(bytes);
  for (const [offset, tag] of [
    [0, "RIFF"],
    [8, "WAVE"],
    [12, "fmt "],
    [36, "data"],
  ] as const)
    for (let i = 0; i < tag.length; i++)
      view.setUint8(offset + i, tag.charCodeAt(i));
  view.setUint32(4, bytes.byteLength - 8, true);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * stride, true);
  view.setUint16(32, stride, true);
  view.setUint16(34, 16, true);
  view.setUint32(40, size, true);
  const pcm = Array.from({ length: channels }, (_, channel) =>
    buffer.getChannelData(channel),
  );
  let offset = 44;
  for (let frame = first; frame < last; frame++)
    for (const channel of pcm) {
      const value = Math.max(-1, Math.min(1, channel[frame]));
      view.setInt16(
        offset,
        Math.round(value * (value < 0 ? 32768 : 32767)),
        true,
      );
      offset += 2;
    }
  return {
    wav: new Blob([bytes], { type: "audio/wav" }),
    duration: frames / rate,
  };
}
