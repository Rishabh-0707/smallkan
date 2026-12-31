import { expect, it } from "vitest";
import {
  choosePhraseTarget,
  finalHistoryLimit,
  observeEq,
  readDrillProgress,
  recordDrill,
  recommendFinalDrill,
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
  expect(progress.final).toEqual({
    attempts: 0,
    passes: 0,
    latest: null,
    history: [],
  });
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

  let progress = recordDrill(readDrillProgress(null), "final", full, 1000);
  progress = recordDrill(progress, "final", drifted, 2000);
  expect(readDrillProgress(JSON.parse(JSON.stringify(progress))).final).toEqual(
    {
      bestScore: 3,
      attempts: 2,
      passes: 1,
      latest: drifted,
      history: [
        {
          completedAt: 2000,
          score: 2,
          skills: { beatmatch: false, phrase: true, eq: true },
        },
        {
          completedAt: 1000,
          score: 3,
          skills: { beatmatch: true, phrase: true, eq: true },
        },
      ],
    },
  );
  expect(
    readDrillProgress({
      final: { attempts: 1, bestScore: -1, latest: { ...full, score: 8 } },
    }).final,
  ).toMatchObject({ bestScore: 0, latest: null });
});

it("recommends the most missed skill and breaks ties by the most recent miss", () => {
  const allPassed = { beatmatch: true, phrase: true, eq: true };
  const missedEq = {
    completedAt: 1000,
    score: 2,
    skills: { ...allPassed, eq: false },
  };
  const missedPhrase = {
    completedAt: 2000,
    score: 2,
    skills: { ...allPassed, phrase: false },
  };
  const passed = { completedAt: 3000, score: 3, skills: allPassed };
  const unknown = { completedAt: null, score: 0, skills: null };
  expect(recommendFinalDrill([passed, unknown])).toBeNull();
  expect(recommendFinalDrill([passed, missedPhrase, missedEq])).toMatchObject({
    drill: { id: "phrase" },
    misses: 1,
    attempts: 3,
  });
  expect(
    recommendFinalDrill([passed, missedPhrase, missedEq, missedEq, unknown]),
  ).toMatchObject({
    drill: { id: "eq" },
    misses: 2,
    attempts: 4,
  });
});

it("recovers only the latest legacy score and bounds the history while keeping the all-time best", () => {
  const latest = {
    passed: false,
    score: 2,
    feedback: [
      "Beatmatching · Passed. Good timing.",
      "Phrase timing · Keep practicing. You started early.",
      "EQ handoff · Passed. Well timed.",
    ],
  };
  let progress = readDrillProgress({
    final: { attempts: 4, passes: 1, bestScore: 3, latest },
  });
  expect(progress.final.history).toEqual([
    {
      completedAt: null,
      score: 2,
      skills: { beatmatch: true, phrase: false, eq: true },
    },
  ]);
  expect(recommendFinalDrill(progress.final.history)?.drill.id).toBe("phrase");
  const unknown = readDrillProgress({
    final: { attempts: 1, latest: { ...latest, feedback: [] } },
  });
  expect(unknown.final.history[0]?.skills).toBeNull();
  expect(recommendFinalDrill(unknown.final.history)).toBeNull();
  for (let i = 1; i <= 25; i++)
    progress = recordDrill(
      progress,
      "final",
      {
        ...latest,
        skills: { beatmatch: true, phrase: true, eq: false },
      },
      i,
    );
  progress = readDrillProgress(JSON.parse(JSON.stringify(progress)));
  expect(progress.final.history).toHaveLength(finalHistoryLimit);
  expect(progress.final.history[0]?.completedAt).toBe(25);
  expect(progress.final.history.at(-1)?.completedAt).toBe(6);
  expect(progress.final).toMatchObject({
    attempts: 29,
    passes: 1,
    bestScore: 3,
  });
});
