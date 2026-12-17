import { describe, it, expect } from "vitest";
import {
  defaultRules,
  playlistTrackIds,
  encodePlaylist,
  decodePlaylist,
} from "../packages/music-library/playlists";
import {
  validPreparation,
  validRules,
} from "../packages/music-library/preparation-schema.mjs";
import {
  reducePreparation,
  emptyPreparation,
} from "../packages/music-library/preparation";
import type { Playlist } from "../packages/music-library/preparation-types";
import type { Track } from "../packages/music-library/types";
const id = "00000000-0000-4000-8000-000000000001";
const track = (
  id: string,
  title: string,
  bpm: number | null,
  source: Track["source"] = "practice",
): Track => ({
  id,
  title,
  bpm,
  source,
  artist: "Artist",
  genre: "House",
  duration: 60,
  key: null,
  firstBeat: null,
  status: "Manual",
});
const tracks = [
  track("practice-0", "Night", 124),
  track("practice-1", "Dawn", null),
  track("a".repeat(64), "Local", 120, "local"),
];
const smart = (rules = defaultRules()): Playlist => ({
  id,
  name: "Live",
  trackIds: [],
  rules,
});
describe("smart playlists", () => {
  it("combines text, genre, source, tempo and favorites using actual metadata", () => {
    const p = smart({
      ...defaultRules(),
      text: "niGHT",
      genre: "HOUSE",
      source: "practice",
      minBpm: 123,
      maxBpm: 125,
      favoritesOnly: true,
    });
    expect(playlistTrackIds(p, tracks, [])).toEqual([]);
    expect(playlistTrackIds(p, tracks, ["practice-0"])).toEqual(["practice-0"]);
    expect(
      playlistTrackIds(
        p,
        tracks.map((t) => ({ ...t, bpm: 126 })),
        ["practice-0"],
      ),
    ).toEqual([]);
  });
  it("keeps unknown tempos without BPM rules and excludes them when bounded", () => {
    expect(playlistTrackIds(smart(), tracks, [])).toContain("practice-1");
    expect(
      playlistTrackIds(smart({ ...defaultRules(), maxBpm: 125 }), tracks, []),
    ).not.toContain("practice-1");
  });
  it("orders before limiting, updates on imports, and preserves normal reference ordering", () => {
    const p = smart({ ...defaultRules(), sort: "bpm", limit: 1 });
    expect(playlistTrackIds(p, tracks, [])).toEqual(["a".repeat(64)]);
    expect(
      playlistTrackIds(p, [...tracks, track("practice-2", "New", 100)], []),
    ).toEqual(["practice-2"]);
    expect(
      playlistTrackIds(
        { ...p, rules: undefined, trackIds: ["practice-999", "practice-0"] },
        tracks,
        [],
      ),
    ).toEqual(["practice-999", "practice-0"]);
  });
  it("rejects invalid rules and prevents manual reference edits on smart lists", () => {
    for (const r of [
      { ...defaultRules(), limit: 0 },
      { ...defaultRules(), minBpm: 130, maxBpm: 120 },
      { ...defaultRules(), minBpm: NaN },
      { ...defaultRules(), source: "url" },
    ])
      expect(validRules(r)).toBe(false);
    const data = { ...emptyPreparation(), playlists: [smart()] };
    expect(validPreparation(data)).toBe(true);
    expect(() =>
      reducePreparation(data, { type: "add", id, trackId: "practice-0" }),
    ).toThrow("rules");
    expect(
      validPreparation({
        ...data,
        playlists: [{ ...smart(), trackIds: ["practice-0"] }],
      }),
    ).toBe(false);
  });
});
describe("playlist exchange", () => {
  it("round-trips legacy manual order, unknown references and smart rules with a fresh identity", () => {
    for (const p of [
      {
        id,
        name: "<script>safe text</script>",
        trackIds: ["practice-999", "practice-0"],
      },
      smart({ ...defaultRules(), genre: "House", minBpm: 120 }),
    ]) {
      const text = encodePlaylist(p),
        restored = decodePlaylist(text, "00000000-0000-4000-8000-000000000002");
      expect(restored).toEqual({ ...p, id: restored.id });
      expect(restored.id).not.toBe(p.id);
      expect(JSON.parse(text)).not.toHaveProperty("audio");
    }
  });
  it("rejects paths, remote links, unexpected properties, bad versions and duplicate IDs", () => {
    const good = JSON.parse(
      encodePlaylist({ id, name: "Set", trackIds: ["practice-0"] }),
    );
    for (const bad of [
      { ...good, version: 2 },
      { ...good, playlist: { ...good.playlist, url: "https://example.com" } },
      { ...good, playlist: { ...good.playlist, trackIds: ["../../media"] } },
      {
        ...good,
        playlist: { ...good.playlist, trackIds: ["practice-0", "practice-0"] },
      },
      null,
    ])
      expect(() => decodePlaylist(JSON.stringify(bad), id)).toThrow();
    expect(() => decodePlaylist("{", id)).toThrow("JSON");
    expect(() => decodePlaylist(" ".repeat(1024 * 1024 + 1), id)).toThrow(
      "1 MiB",
    );
  });
  it("preserves existing playlists on import and rejects the whole change at capacity", () => {
    const original = {
      ...emptyPreparation(),
      playlists: [{ id, name: "Existing", trackIds: ["practice-0"] }],
    };
    const imported = decodePlaylist(
      encodePlaylist(smart()),
      "00000000-0000-4000-8000-000000000002",
    );
    const result = reducePreparation(original, {
      type: "create",
      playlist: imported,
    });
    expect(result.playlists[0]).toEqual(original.playlists[0]);
    expect(result.playlists).toHaveLength(2);
    const full = {
      ...original,
      playlists: Array.from({ length: 100 }, (_, i) => ({
        ...original.playlists[0],
        id: `00000000-0000-4000-8000-${i.toString().padStart(12, "0")}`,
      })),
    };
    expect(() =>
      reducePreparation(full, {
        type: "create",
        playlist: { ...imported, id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" },
      }),
    ).toThrow();
    expect(full.playlists).toHaveLength(100);
  });
});
