import { encodePlaylistText } from "./playlist-text.mjs";
import type { Track } from "./types";
import type {
  Playlist,
  SmartRules,
  PlaylistExchange,
} from "./preparation-types";
import { validPlaylistExchange, validRules } from "./preparation-schema.mjs";
export const defaultRules = (): SmartRules => ({
  text: "",
  genre: "",
  minBpm: null,
  maxBpm: null,
  source: "all",
  favoritesOnly: false,
  sort: "library",
  limit: 2000,
});
export function playlistTrackIds(
  playlist: Playlist,
  tracks: Track[],
  favorites: string[],
): string[] {
  const r = playlist.rules;
  if (!r) return playlist.trackIds;
  if (!validRules(r)) return [];
  const favoriteIds = new Set(favorites);
  const matches = tracks.filter(
    (t) =>
      [t.title, t.artist, t.genre]
        .join(" ")
        .toLowerCase()
        .includes(r.text.trim().toLowerCase()) &&
      (t.genre ?? "").toLowerCase().includes(r.genre.trim().toLowerCase()) &&
      (r.source === "all" || t.source === r.source) &&
      (!r.favoritesOnly || favoriteIds.has(t.id)) &&
      (r.minBpm === null ||
        (t.bpm !== null && Number.isFinite(t.bpm) && t.bpm >= r.minBpm)) &&
      (r.maxBpm === null ||
        (t.bpm !== null && Number.isFinite(t.bpm) && t.bpm <= r.maxBpm)),
  );
  if (r.sort === "title")
    matches.sort(
      (a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id),
    );
  if (r.sort === "bpm")
    matches.sort(
      (a, b) =>
        (a.bpm ?? Infinity) - (b.bpm ?? Infinity) ||
        a.title.localeCompare(b.title) ||
        a.id.localeCompare(b.id),
    );
  return matches.slice(0, r.limit).map((t) => t.id);
}
export function encodePlaylist(playlist: Playlist): string {
  const { name, trackIds, rules } = playlist;
  const data: PlaylistExchange = {
    format: "smallkan-playlist",
    version: 1,
    playlist: { name, trackIds, ...(rules ? { rules } : {}) },
  };
  if (!validPlaylistExchange(data)) throw Error("Invalid playlist");
  const text = JSON.stringify(data, null, 2);
  if (new TextEncoder().encode(text).length > 1024 * 1024)
    throw Error("Playlist exceeds 1 MiB");
  return text;
}
export function decodePlaylist(text: string, id: string): Playlist {
  if (new TextEncoder().encode(text).length > 1024 * 1024)
    throw Error("Playlist exceeds 1 MiB");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw Error("Playlist file is invalid JSON");
  }
  if (!validPlaylistExchange(data))
    throw Error("Unsupported or invalid smallkan playlist");
  return { id, ...data.playlist };
}
export async function exportPlaylist(
  playlist: Playlist,
  format: "json" | "m3u" | "pls" = "json",
  tracks: Track[] = [],
  favorites: string[] = [],
): Promise<boolean> {
  const snapshot =
    format === "json"
      ? playlist
      : {
          id: playlist.id,
          name: playlist.name,
          trackIds: playlistTrackIds(playlist, tracks, favorites),
        };
  const text = encodePlaylist(snapshot);
  if (window.localMusic) return window.localMusic.exportPlaylist(text, format);
  const output =
    format === "json"
      ? text
      : encodePlaylistText(
          snapshot.name,
          snapshot.trackIds.map((id) => ({
            id,
            reference: "smallkan:track:" + id,
          })),
          format,
        );
  const url = URL.createObjectURL(
    new Blob([output], {
      type: format === "json" ? "application/json" : "text/plain;charset=utf-8",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "smallkan-playlist." + (format === "m3u" ? "m3u8" : format);
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
