import { it, expect } from "vitest";
import { qualifyPlayback } from "../packages/audio-engine/qualification.mjs";
const clean = {
  elapsed: 1200.1,
  checks: 4700,
  signalChecks: 4700,
  diagnostics: {
    contextInterruptions: 0,
    clockStalls: 0,
    lateSteps: 0,
    followDeadlines: 0,
  },
  closed: "closed",
  playing: false,
  sequence: false,
};
it("qualifies only complete signal/timing/cleanup evidence", () => {
  expect(qualifyPlayback(clean)).toEqual([]);
  for (const report of [
    null,
    {},
    { ...clean, elapsed: 1199 },
    { ...clean, elapsed: NaN },
    { ...clean, signalChecks: 4699 },
    { ...clean, checks: 0 },
    { ...clean, closed: "running" },
    { ...clean, playing: true },
    ...Object.keys(clean.diagnostics).map((key) => ({
      ...clean,
      diagnostics: { ...clean.diagnostics, [key]: 1 },
    })),
  ])
    expect(qualifyPlayback(report).length).toBeGreaterThan(0);
});
