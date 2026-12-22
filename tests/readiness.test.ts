import { it, expect, vi } from "vitest";
import { awaitAudioReady } from "../packages/audio-engine/readiness";
it("waits for a delayed backend clock instead of trusting running state", async () => {
  vi.useFakeTimers();
  let clock = 0;
  const context = {
    state: "running" as AudioContextState,
    get currentTime() {
      return clock;
    },
    resume: async () => {},
  };
  try {
    let done = false;
    const task = awaitAudioReady(context).then(() => (done = true));
    await vi.advanceTimersByTimeAsync(120);
    expect(done).toBe(false);
    clock = 0.01;
    await vi.advanceTimersByTimeAsync(20);
    await task;
    expect(done).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});
it("bounds a hung resume and a frozen clock and rejects closed contexts", async () => {
  vi.useFakeTimers();
  try {
    for (const resume of [() => new Promise<void>(() => {}), async () => {}]) {
      const task = awaitAudioReady(
        { state: "running", currentTime: 0, resume },
        100,
      );
      const assertion = expect(task).rejects.toThrow("did not advance");
      await vi.advanceTimersByTimeAsync(120);
      await assertion;
    }
    await expect(
      awaitAudioReady({
        state: "closed",
        currentTime: 0,
        resume: async () => {},
      }),
    ).rejects.toThrow("closed");
  } finally {
    vi.useRealTimers();
  }
});

it("restarts a frozen running context once on explicit recovery", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  let clock = 0;
  const context = {
    state: "running" as AudioContextState,
    get currentTime() {
      return clock;
    },
    resume: async () => {},
  };
  const restart = vi.fn(async () => {});
  try {
    let ready = false;
    const task = awaitAudioReady(context, undefined, restart).then(
      () => (ready = true),
    );
    await vi.advanceTimersByTimeAsync(399);
    expect(restart).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(500);
    expect(restart).toHaveBeenCalledTimes(1);
    expect(ready).toBe(false);
    clock = 0.01;
    await vi.advanceTimersByTimeAsync(20);
    await task;
    expect(ready).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});
