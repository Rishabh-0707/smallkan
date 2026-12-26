import { it, expect } from "vitest";
import {
  handoffPlan,
  handoffCurves,
  handoffCue,
} from "../packages/audio-engine/handoff";
import { beatAt } from "../packages/audio-engine/grid";
import type { Track } from "../packages/music-library/types";
import { PreloadedQueue } from "../packages/music-library/preloaded-queue";
it("plans a shared end boundary and equal-power fade", () => {
  expect(handoffPlan(1, 10, 2)).toEqual({ start: 8, end: 10, duration: 2 });
  expect(handoffPlan(1, 10, 0).start).toBe(10);
  expect(() => handoffPlan(1, 1.01, 2)).toThrow();
  expect(() => handoffPlan(1, 1.3, 0, 0.2)).toThrow();
  const locked = handoffPlan(1, 3.2, 2, 0.2);
  expect(locked.start - 0.2).toBeCloseTo(1.1);
  expect(locked.end).toBe(3.2);
  const c = handoffCurves("A");
  for (let i = 0; i < 129; i++)
    expect(c.A[i] ** 2 + c.B[i] ** 2).toBeCloseTo(1);
});
it("cues the earliest matching phase on different grids and preserves the start when alignment is unavailable", () => {
  const incoming = { bpm: 120, firstBeat: 0.25 } as Track;
  const outgoing = {
    bpm: 120,
    firstBeat: 0,
    tempoChanges: [{ time: 1, bpm: 90 }],
  } as Track;
  const outgoingPosition = 1.5;
  const cue = handoffCue(outgoing, outgoingPosition, incoming, 1);
  expect(cue).toBeCloseTo(0.125);
  expect(
    beatAt(outgoing, outgoingPosition) - beatAt(incoming, cue),
  ).toBeCloseTo(3);
  expect(handoffCue(outgoing, outgoingPosition, incoming, 0.1)).toBe(0);
  expect(
    handoffCue(outgoing, outgoingPosition, { ...incoming, firstBeat: null }, 1),
  ).toBe(0);
});
it("matches a 16-beat phrase on changing grids and falls back to one beat when the fade needs more audio", () => {
  const incoming = {
    bpm: 120,
    firstBeat: 0.25,
    tempoChanges: [{ time: 2.25, bpm: 90 }],
  } as Track;
  const outgoing = { bpm: 120, firstBeat: 0 } as Track;
  const cue = handoffCue(outgoing, 11.5, incoming, 6, true);
  expect(cue).toBeCloseTo(4.25);
  expect(beatAt(outgoing, 11.5) - beatAt(incoming, cue)).toBeCloseTo(16);
  expect(handoffCue(outgoing, 11.5, incoming, 1, true)).toBeCloseTo(0.25);
  expect(handoffCue(outgoing, 11.5, incoming, 0.1, true)).toBe(0);
});
it("uses detected phrase origins independently of the first beat and preserves beat phase", () => {
  const track = { bpm: 120, firstBeat: 0 } as Track;
  expect(
    handoffCue(track, 19.5, track, 8, true, [8, 24, 40], [12, 28]),
  ).toBeCloseTo(5.5);
  expect(handoffCue(track, 19.5, track, 3.75, true)).toBeCloseTo(3.5);
  expect(
    handoffCue(track, 19.5, track, 1, true, [8, 24, 40], [12, 28]),
  ).toBeCloseTo(0);
});
it("preloads once, validates the head and schedules only near the boundary", async () => {
  let remaining = 20,
    decoded = 0,
    scheduled = 0,
    consumed = 0;
  const item = { id: "id", trackId: "practice-0" };
  const q = new PreloadedQueue({
    head: async () => item,
    track: () => ({ id: "practice-0" }) as never,
    decode: async () => {
      decoded++;
      return {} as AudioBuffer;
    },
    consume: async () => {
      consumed++;
      return true;
    },
    restore: async () => true,
    remaining: () => remaining,
    schedule: () => {
      scheduled++;
      return "B";
    },
    cancel: () => {},
    changed: () => {},
    notice: () => {},
  });
  q.arm("A", 2);
  await q.tick();
  await q.tick();
  expect(decoded).toBe(1);
  expect(consumed).toBe(0);
  remaining = 3;
  await q.tick();
  expect(scheduled).toBe(1);
  expect(consumed).toBe(1);
  await q.tick();
  expect(scheduled).toBe(1);
});
it("retains work after cancelled decode and restores a consumed head on schedule failure", async () => {
  let consumed = 0,
    restored = 0;
  let resolve!: (b: AudioBuffer) => void;
  const ports = {
    head: async () => ({ id: "id", trackId: "practice-0" }),
    track: () => ({ id: "practice-0" }) as never,
    decode: () => new Promise<AudioBuffer>((r) => (resolve = r)),
    consume: async () => {
      consumed++;
      return true;
    },
    restore: async () => {
      restored++;
      return true;
    },
    remaining: () => 1,
    schedule: (): "B" => {
      throw Error("busy");
    },
    cancel: () => {},
    changed: () => {},
    notice: () => {},
  };
  const q = new PreloadedQueue(ports);
  q.arm("A");
  const task = q.tick();
  await Promise.resolve();
  q.arm(null);
  resolve({} as AudioBuffer);
  await task;
  expect(consumed).toBe(0);
  ports.decode = async () => ({}) as AudioBuffer;
  q.arm("A");
  await q.tick();
  expect(restored).toBe(1);
  expect(q.deck).toBe(null);
});
