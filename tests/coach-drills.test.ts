import { expect, it } from "vitest";
import {
  choosePhraseTarget,
  observeEq,
  readDrillProgress,
  recordDrill,
  reviewBeatmatch,
  reviewEq,
  reviewFinal,
  reviewPhrase,
} from "../packages/intelligence/coach-drills";

it("credits a stable manual beatmatch after four beats and rejects automation", () => {
  const start = { beat: 12, bpmGap: 0.3, phaseGap: 0.08 };
  const run = {
    id: "beatmatch" as const,
    manualTempo: true,
    manualCue: true,
    assisted: false,
    start,
  };
  const finish = { beat: 16, bpmGap: 0.4, phaseGap: 0.13 };
  expect(reviewBeatmatch(run, { ...finish, beat: 15.99 })).toBeNull();
  expect(reviewBeatmatch(run, finish)?.passed).toBe(true);
  expect(reviewBeatmatch({ ...run, assisted: true }, finish)?.passed).toBe(
    false,
  );
  expect(reviewBeatmatch(run, { ...finish, phaseGap: 0.22 })?.passed).toBe(
    false,
  );
  expect(reviewBeatmatch({ ...run, manualTempo: false }, finish)?.passed).toBe(
    false,
  );
});

it("checks the chosen phrase rather than any marker and labels a grid fallback", () => {
  const target = choosePhraseTarget(9, 74, [12, 24, 40]);
  expect(target).toEqual({ beat: 24, estimated: true });
  expect(choosePhraseTarget(9, 74, [])).toEqual({ beat: 16, estimated: false });
  expect(choosePhraseTarget(24, 32, [28])).toBeNull();
  expect(reviewPhrase(target!, 24.6, 29).passed).toBe(true);
  expect(reviewPhrase(target!, 40, 45).passed).toBe(false);
  expect(reviewPhrase(target!, 24, 26).passed).toBe(false);
});

it("requires the incoming trim, outgoing cut and incoming restore in order", () => {
  const run = { outBase: -2, inBase: 2, incomingTrim: false, bassSwap: false };
  const cut = observeEq(run, 0.42, -2, -3);
  const swap = observeEq(cut, 0.68, -7, 2);
  expect(reviewEq(swap, 2, 8).passed).toBe(true);
  expect(reviewEq(swap, -4, 8).passed).toBe(false);
  expect(reviewEq(cut, 2, 8).passed).toBe(false);
  expect(reviewEq(observeEq(run, 0.7, -7, 2), 2, 8).passed).toBe(false);
  expect(reviewEq(swap, 2, 1).passed).toBe(false);
});

it("restores per-drill progress and bounds malformed saved data", () => {
  const saved = {
    beatmatch: {
      attempts: 3,
      passes: 1,
      latest: { passed: true, feedback: ["Final check passed."] },
    },
    phrase: {
      attempts: 1,
      passes: 90000,
      latest: { passed: true, feedback: [42] },
    },
  };
  const progress = readDrillProgress(saved);
  expect(progress.beatmatch).toEqual(saved.beatmatch);
  expect(progress.phrase).toEqual({ attempts: 1, passes: 1, latest: null });
  expect(progress.eq).toEqual({ attempts: 0, passes: 0, latest: null });
  expect(progress.final).toEqual({ attempts: 0, passes: 0, latest: null });
});

it("scores each skill from the same mix and keeps the best score across reloads", () => {
  const ear = {
    passed: true,
    feedback: ["Measured gap", "The kicks stayed close."],
  };
  const target = { beat: 24, estimated: true };
  const eq = { outBase: 0, inBase: 0, incomingTrim: true, bassSwap: true };
  const mix = {
    startBeat: 24.5,
    lastBeat: 29,
    bpmGap: 0.2,
    phaseGap: 0.1,
    phrase: true,
    bassCut: true,
  };
  const full = reviewFinal(ear, target, eq, mix, 0);
  expect(full).toMatchObject({ score: 3, passed: true });

  const drifted = reviewFinal(ear, target, eq, { ...mix, phaseGap: 0.18 }, 0);
  expect(drifted).toMatchObject({ score: 2, passed: false });
  expect(drifted.feedback[0]).toContain("0.18 beats");
  expect(reviewFinal({ ...ear, passed: false }, target, eq, mix, 0).score).toBe(
    2,
  );
  expect(reviewFinal(ear, { ...target, beat: 22 }, eq, mix, 0).score).toBe(2);
  expect(reviewFinal(ear, target, eq, mix, -4).score).toBe(2);
  expect(reviewFinal(ear, target, eq, { ...mix, lastBeat: 26 }, 0).score).toBe(
    1,
  );

  let progress = recordDrill(readDrillProgress(null), "final", full);
  progress = recordDrill(progress, "final", drifted);
  expect(readDrillProgress(JSON.parse(JSON.stringify(progress))).final).toEqual(
    {
      bestScore: 3,
      attempts: 2,
      passes: 1,
      latest: drifted,
    },
  );
  expect(
    readDrillProgress({
      final: { attempts: 1, bestScore: -1, latest: { ...full, score: 8 } },
    }).final,
  ).toMatchObject({ bestScore: 0, latest: null });
});
