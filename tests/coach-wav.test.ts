import { expect, it } from "vitest";
import { encodeCoachWav } from "../packages/audio-engine/coach-wav";
import { coachLoopFilename } from "../packages/intelligence/coach-loop-library";

it("writes only the selected PCM frames with both channels and a valid WAV header", async () => {
  const pcm = [Float32Array.of(0, 1, -1, 0), Float32Array.of(0, -0.5, 0.5, 0)];
  const buffer = {
    sampleRate: 8000,
    numberOfChannels: 2,
    length: 4,
    getChannelData: (channel: number) => pcm[channel],
  };
  const { wav, duration } = encodeCoachWav(buffer, 1 / 8000, 2 / 8000);
  expect(duration).toBe(2 / 8000);
  expect(wav.type).toBe("audio/wav");
  const view = new DataView(await wav.arrayBuffer());
  expect(view.getUint32(4, true)).toBe(44);
  expect(view.getUint16(22, true)).toBe(2);
  expect(view.getUint32(24, true)).toBe(8000);
  expect(view.getUint32(40, true)).toBe(8);
  expect([44, 46, 48, 50].map((offset) => view.getInt16(offset, true))).toEqual(
    [32767, -16384, -32768, 16384],
  );
  expect(() => encodeCoachWav(buffer, 0, 0)).toThrow(/no audio/);
  expect(coachLoopFilename("../\\*")).toBe("smallkan-review-loop.wav");
});

it("round-trips named loops and rejects corrupt or incomplete audio", async () => {
  const { exportCoachLoops, readCoachBackup } =
    await import("../packages/intelligence/coach-loop-library");
  const clip = encodeCoachWav(
    {
      sampleRate: 8000,
      numberOfChannels: 1,
      length: 4,
      getChannelData: () => Float32Array.of(0, 0.2, 0.4, -0.5),
    },
    0,
    4 / 8000,
  );
  const loops = ["Intro 🎧", "Break"].map((name) => ({
    id: crypto.randomUUID(),
    name,
    createdAt: Date.now(),
    ...clip,
  }));
  const backup = await exportCoachLoops(loops);
  const restored = await readCoachBackup(backup);
  expect(restored.map((loop) => loop.name)).toEqual(["Intro 🎧", "Break"]);
  expect(await restored[1].wav.arrayBuffer()).toEqual(
    await clip.wav.arrayBuffer(),
  );
  const bytes = new Uint8Array(await backup.arrayBuffer());
  bytes[bytes.length - 1] ^= 1;
  await expect(readCoachBackup(new Blob([bytes]))).rejects.toThrow();
  await expect(readCoachBackup(backup.slice(0, -1))).rejects.toThrow();
});
