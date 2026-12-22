import { describe, it, expect } from "vitest";
import {
  beatAt,
  timeAtBeat,
  tempoAt,
  gridLoop,
  validateTempoChanges,
} from "../packages/audio-engine/grid";
import { AudioDiagnostics } from "../packages/audio-engine/diagnostics";
import { transition } from "../packages/intelligence/rules";
import type { Track } from "../packages/music-library/types";
const grid = {
  bpm: 120,
  firstBeat: 1,
  tempoChanges: [
    { time: 5, bpm: 60 },
    { time: 9, bpm: 180 },
  ],
};
describe("piecewise tempo grids", () => {
  it("integrates tempo while preserving beat phase and inverse timing", () => {
    expect(beatAt(grid, 5)).toBe(8);
    expect(beatAt(grid, 9)).toBe(12);
    expect(beatAt(grid, 10)).toBe(15);
    for (const t of [0, 1, 4.99, 5, 6.25, 8.99, 9, 12])
      expect(timeAtBeat(grid, beatAt(grid, t))).toBeCloseTo(t);
    expect(tempoAt(grid, 4.99)).toBe(120);
    expect(tempoAt(grid, 5)).toBe(60);
  });
  it("sizes a loop across a tempo change", () => {
    expect(gridLoop(grid, 4.8, 4, 20)).toEqual({ start: 4.5, end: 8 });
    expect(gridLoop(grid, 19.9, 4, 20)?.end).toBe(20);
  });
  it("preserves legacy constant tempo and fractional change points", () => {
    expect(beatAt({ bpm: 120, firstBeat: 0 }, 3)).toBe(6);
    const fractional = {
      bpm: 120,
      firstBeat: 0,
      tempoChanges: [{ time: 1.25, bpm: 60 }],
    };
    expect(beatAt(fractional, 1.25)).toBe(2.5);
    expect(timeAtBeat(fractional, 3)).toBe(1.75);
  });
  it("rejects overlapping, unordered and out-of-range changes", () => {
    for (const changes of [
      [{ time: 0, bpm: 120 }],
      [{ time: 20, bpm: 120 }],
      [{ time: 5, bpm: 0 }],
      [
        { time: 5, bpm: 120 },
        { time: 4, bpm: 130 },
      ],
    ])
      expect(() => validateTempoChanges(changes, 20, 1)).toThrow();
    expect(() => validateTempoChanges(grid.tempoChanges, 20, 1)).not.toThrow();
  });
  it("reserves fixed-length automatic blends for constant-tempo data", () => {
    const t = {
      ...grid,
      id: "fixture",
      title: "Fixture",
      artist: "",
      duration: 20,
      status: "Manual",
      source: "local",
      key: null,
      genre: "",
    } as Track;
    expect(transition(t, t, 1)).toBeNull();
  });
});
describe("measured audio diagnostics", () => {
  it("detects clock stalls once per episode while excluding idle time and wall timer delays", () => {
    const d = new AudioDiagnostics();
    d.sample(0, 0, "running", true);
    d.sample(300, 0.3, "running", true);
    d.sample(1600, 1.6, "running", true);
    expect(d.clockStalls).toBe(0);
    d.sample(1900, 1.6, "running", true);
    d.sample(2200, 1.6, "running", true);
    expect(d.clockStalls).toBe(1);
    expect(d.events[0].detail).toContain("wall 300.0 ms, audio 0.0 ms");
    d.sample(2500, 1.9, "running", true);
    d.sample(2800, 1.9, "running", true);
    expect(d.clockStalls).toBe(2);
    d.sample(3100, 1.9, "running", false);
    expect(d.clockStalls).toBe(2);
  });
  it("triggers recovery only after sustained active clock freeze", () => {
    const d = new AudioDiagnostics();
    expect(d.sample(0, 1, "running", true)).toBe(false);
    expect(d.sample(900, 1, "running", true)).toBe(false);
    expect(d.sample(1200, 1.1, "running", true)).toBe(false);
    expect(d.sample(1500, 1.1, "running", true)).toBe(false);
    expect(d.sample(1800, 1.1, "running", true)).toBe(false);
    expect(d.sample(2100, 1.1, "running", true)).toBe(true);
    expect(d.sample(2400, 1.1, "running", false)).toBe(false);
    expect(d.sample(2700, 1.1, "running", true)).toBe(false);
    d.context("suspended", true);
    expect(d.sample(3000, 1.1, "suspended", true)).toBe(false);
    d.context("running", true);
    expect(d.sample(3300, 1.1, "running", true)).toBe(false);
  });
  it("counts context interruptions and bounded scheduler history with reset", () => {
    const d = new AudioDiagnostics();
    d.context("suspended", false);
    d.context("suspended", true);
    d.context("running", true);
    expect(d.contextInterruptions).toBe(1);
    for (let i = 0; i < 150; i++) d.missedStep(i);
    expect(d.lateSteps).toBe(150);
    expect(d.events).toHaveLength(100);
    expect(d.maxLatenessMs).toBe(149);
    d.reset();
    expect(d.snapshot()).toMatchObject({
      contextInterruptions: 0,
      clockStalls: 0,
      lateSteps: 0,
      events: [],
    });
  });
});

it("retains bounded independent clock evidence", () => {
  const d = new AudioDiagnostics();
  for (let i = 0; i < 150; i++)
    d.sample(i * 300, i * 0.3, i === 149 ? "suspended" : "running", i > 0);
  const copy = d.snapshot();
  expect(copy.samples).toHaveLength(120);
  expect(copy.samples.at(-1)).toMatchObject({
    state: "suspended",
    wallDelta: 300,
  });
  copy.samples[0].wall = 999;
  expect(d.snapshot().samples[0].wall).not.toBe(999);
  d.reset();
  expect(d.snapshot().samples).toEqual([]);
});
