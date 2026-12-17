import { describe, it, expect, vi } from "vitest";
import {
  reducePreparation,
  emptyPreparation,
  mutatePreparation,
} from "../packages/music-library/preparation";
import { validPreparation } from "../packages/music-library/preparation-schema.mjs";
const id = "00000000-0000-4000-8000-000000000001",
  next = "00000000-0000-4000-8000-000000000002";
describe("local set preparation", () => {
  it("creates, deduplicates, orders and removes references without mutating saved data", () => {
    const initial = emptyPreparation();
    let p = reducePreparation(initial, {
      type: "create",
      playlist: { id, name: "  Opening  ", trackIds: [] },
    });
    p = reducePreparation(p, { type: "add", id, trackId: "practice-0" });
    p = reducePreparation(p, { type: "add", id, trackId: "practice-1" });
    p = reducePreparation(p, { type: "add", id, trackId: "practice-0" });
    p = reducePreparation(p, {
      type: "move",
      id,
      trackId: "practice-1",
      direction: -1,
    });
    expect(p.playlists[0]).toEqual({
      id,
      name: "Opening",
      trackIds: ["practice-1", "practice-0"],
    });
    expect(initial.playlists).toEqual([]);
    p = reducePreparation(p, { type: "remove", id, trackId: "practice-0" });
    expect(p.playlists[0].trackIds).toEqual(["practice-1"]);
    expect(reducePreparation(p, { type: "delete", id }).playlists).toEqual([]);
  });
  it("consumes exact queue entries without removing a requeued track", () => {
    let p = reducePreparation(emptyPreparation(), {
      type: "enqueue",
      item: { id, trackId: "practice-0" },
    });
    p = reducePreparation(p, {
      type: "enqueue",
      item: { id: next, trackId: "practice-0" },
    });
    expect(p.queue).toHaveLength(1);
    p = reducePreparation(p, { type: "dequeue", id });
    p = reducePreparation(p, {
      type: "enqueue",
      item: { id: next, trackId: "practice-0" },
    });
    expect(reducePreparation(p, { type: "dequeue", id }).queue[0].id).toBe(
      next,
    );
  });
  it("keeps the latest start for each track and bounds history", () => {
    let p = emptyPreparation();
    for (let n = 0; n < 110; n++)
      p = reducePreparation(p, {
        type: "played",
        event: { trackId: `practice-${n}`, deckId: "A", at: n },
      });
    expect(p.recent).toHaveLength(100);
    expect(p.recent[0].at).toBe(109);
    p = reducePreparation(p, {
      type: "played",
      event: { trackId: "practice-109", deckId: "B", at: 2 },
    });
    expect(p.recent[0].deckId).toBe("A");
  });
  it("rejects malformed imported metadata and collection limits", () => {
    const p = emptyPreparation();
    expect(
      validPreparation({ ...p, queue: [{ id, trackId: "../../audio" }] }),
    ).toBe(false);
    expect(() =>
      reducePreparation(p, {
        type: "create",
        playlist: { id, name: " ", trackIds: [] },
      }),
    ).toThrow();
    expect(
      validPreparation({
        ...p,
        playlists: Array.from({ length: 101 }, () => ({
          id,
          name: "x",
          trackIds: [],
        })),
      }),
    ).toBe(false);
    expect(
      validPreparation({
        ...p,
        recent: [{ trackId: "practice-0", deckId: "C", at: 0 }],
      }),
    ).toBe(false);
  });
  it("retries compare-and-swap conflicts against the latest saved collection", async () => {
    let snapshot = { revision: 0, data: emptyPreparation() };
    let conflict = true;
    vi.stubGlobal("window", {
      localMusic: {
        loadPreparation: async () => snapshot,
        savePreparation: async (
          data: typeof snapshot.data,
          revision: number,
        ) => {
          if (conflict) {
            conflict = false;
            snapshot = {
              revision: 1,
              data: reducePreparation(snapshot.data, {
                type: "enqueue",
                item: { id: next, trackId: "practice-1" },
              }),
            };
            return null;
          }
          expect(revision).toBe(snapshot.revision);
          return (snapshot = { revision: revision + 1, data });
        },
      },
    });
    try {
      const saved = await mutatePreparation({
        type: "enqueue",
        item: { id, trackId: "practice-0" },
      });
      expect(saved.data.queue.map((q) => q.trackId)).toEqual([
        "practice-1",
        "practice-0",
      ]);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
