import { afterEach, describe, it, expect, vi } from "vitest";
import type { Track } from "../packages/music-library/types";
const fixture: Track = {
  id: "a".repeat(64),
  title: "Fixture",
  artist: "",
  genre: "",
  duration: 20,
  bpm: 120,
  key: "C major",
  firstBeat: 0.125,
  status: "Manual",
  source: "local",
};
async function setup() {
  vi.resetModules();
  vi.useFakeTimers();
  const tracks = new Map<string, Track>([
    [fixture.id, structuredClone(fixture)],
  ]);
  const api = {
    list: vi.fn(async () => structuredClone([...tracks.values()])),
    update: vi.fn(async (t: Track) => {
      tracks.set(t.id, structuredClone(t));
    }),
    analyze: vi.fn(async () => ({
      bpm: 130,
      key: "D major",
      firstBeat: 0,
      confidence: 0.5,
      analysisVersion: "test",
    })),
    cancelAnalysis: vi.fn(async () => {}),
  };
  vi.stubGlobal("window", { localMusic: api });
  vi.stubGlobal(
    "OfflineAudioContext",
    class {
      createBufferSource() {
        return { buffer: null, connect() {}, start() {} };
      }
      get destination() {
        return {};
      }
      async startRendering() {
        return { getChannelData: () => new Float32Array(32) };
      }
    },
  );
  const library = await import("../packages/music-library/library");
  const publish = vi.fn();
  const run = (track = fixture) =>
    library.retryAnalysis(
      track,
      {} as AudioContext,
      publish,
      {} as AudioBuffer,
    );
  return { tracks, api, library, publish, run };
}
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
describe("analysis lifecycle", () => {
  it("automatically retries worker failure and preserves manual corrections", async () => {
    const { run, api, tracks } = await setup();
    api.analyze.mockRejectedValueOnce(Error("Temporary failure"));
    const task = run();
    await vi.advanceTimersByTimeAsync(1000);
    await task;
    expect(api.analyze).toHaveBeenCalledTimes(2);
    expect(tracks.get(fixture.id)).toMatchObject({
      bpm: 120,
      key: "C major",
      firstBeat: 0.125,
      job: { state: "COMPLETED", attempts: 2 },
    });
  });
  it("caps worker retries at three attempts with exponential delays", async () => {
    const { run, api, tracks } = await setup();
    api.analyze.mockRejectedValue(Error("Unavailable"));
    const task = run();
    await vi.advanceTimersByTimeAsync(999);
    expect(api.analyze).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(api.analyze).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(2000);
    await task;
    expect(api.analyze).toHaveBeenCalledTimes(3);
    expect(tracks.get(fixture.id)?.job?.state).toBe("FAILED");
  });
  it("cancels backoff and allows an explicit restart", async () => {
    const { run, api, tracks, library, publish } = await setup();
    api.analyze.mockRejectedValueOnce(Error("Unavailable"));
    const task = run();
    await vi.advanceTimersByTimeAsync(0);
    await library.cancelAnalysis(fixture.id, publish);
    await task;
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.analyze).toHaveBeenCalledTimes(1);
    expect(tracks.get(fixture.id)?.job?.state).toBe("CANCELLED");
    await run();
    expect(tracks.get(fixture.id)?.job?.state).toBe("COMPLETED");
  });
  it("cancels queued work and discards a late active result", async () => {
    const { run, api, tracks, library, publish } = await setup();
    let release!: (value: Awaited<ReturnType<typeof api.analyze>>) => void;
    api.analyze.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          release = resolve;
        }),
    );
    const active = run();
    await vi.advanceTimersByTimeAsync(0);
    const second = { ...fixture, id: "b".repeat(64) };
    tracks.set(second.id, second);
    const queued = run(second);
    await vi.advanceTimersByTimeAsync(0);
    await library.cancelAnalysis(second.id, publish);
    await library.cancelAnalysis(fixture.id, publish);
    release({
      bpm: 180,
      key: "G major",
      firstBeat: 1,
      confidence: 1,
      analysisVersion: "late",
    });
    await active;
    await queued;
    expect(api.analyze).toHaveBeenCalledTimes(1);
    expect(tracks.get(fixture.id)).toMatchObject({
      bpm: 120,
      job: { state: "CANCELLED" },
    });
    expect(tracks.get(second.id)?.job?.state).toBe("CANCELLED");
  });
  it("recovers interrupted backoff without resuming cancelled jobs", async () => {
    const { tracks, library } = await setup();
    tracks.set(fixture.id, {
      ...fixture,
      job: { state: "RETRY_WAIT", attempts: 2, nextRetryAt: 1 },
    });
    const second = {
      ...fixture,
      id: "b".repeat(64),
      job: { state: "CANCELLED" as const, attempts: 1 },
    };
    tracks.set(second.id, second);
    await library.recoverAnalysisJobs();
    expect(tracks.get(fixture.id)?.job?.state).toBe("FAILED");
    expect(tracks.get(second.id)?.job?.state).toBe("CANCELLED");
  });
});
