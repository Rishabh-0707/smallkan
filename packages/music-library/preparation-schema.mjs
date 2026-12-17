const unique = (items) => new Set(items).size === items.length;
const id = (value) =>
  typeof value === "string" && /^[a-f0-9-]{36}$/.test(value);
const trackId = (value) =>
  typeof value === "string" &&
  (/^[a-f0-9]{64}$/.test(value) || /^practice-[0-9]{1,6}$/.test(value));
export function emptyPreparation() {
  return { playlists: [], queue: [], recent: [] };
}
export function validPreparation(data) {
  if (
    !data ||
    typeof data !== "object" ||
    !Array.isArray(data.playlists) ||
    !Array.isArray(data.queue) ||
    !Array.isArray(data.recent)
  )
    return false;
  if (
    data.playlists.length > 100 ||
    data.queue.length > 500 ||
    data.recent.length > 100
  )
    return false;
  if (!data.playlists.every(validPlaylist)) return false;
  if (!unique(data.playlists.map((p) => p.id))) return false;
  if (
    !data.queue.every((q) => q && id(q.id) && trackId(q.trackId)) ||
    !unique(data.queue.map((q) => q.id)) ||
    !unique(data.queue.map((q) => q.trackId))
  )
    return false;
  if (
    !data.recent.every(
      (e) =>
        e &&
        trackId(e.trackId) &&
        ["A", "B"].includes(e.deckId) &&
        Number.isSafeInteger(e.at) &&
        e.at >= 0,
    ) ||
    !unique(data.recent.map((e) => e.trackId))
  )
    return false;
  return new TextEncoder().encode(JSON.stringify(data)).length <= 1024 * 1024;
}

const keys = (data, allowed) =>
  Object.keys(data).every((k) => allowed.includes(k));
export function validRules(r) {
  return (
    !!r &&
    typeof r === "object" &&
    keys(r, [
      "text",
      "genre",
      "minBpm",
      "maxBpm",
      "source",
      "favoritesOnly",
      "sort",
      "limit",
    ]) &&
    typeof r.text === "string" &&
    r.text.length <= 100 &&
    typeof r.genre === "string" &&
    r.genre.length <= 80 &&
    [r.minBpm, r.maxBpm].every(
      (n) =>
        n === null ||
        (typeof n === "number" && Number.isFinite(n) && n >= 30 && n <= 300),
    ) &&
    (r.minBpm === null || r.maxBpm === null || r.minBpm <= r.maxBpm) &&
    ["all", "local", "practice"].includes(r.source) &&
    typeof r.favoritesOnly === "boolean" &&
    ["library", "title", "bpm"].includes(r.sort) &&
    Number.isInteger(r.limit) &&
    r.limit >= 1 &&
    r.limit <= 2000
  );
}
export function validPlaylist(p) {
  return (
    !!p &&
    typeof p === "object" &&
    keys(p, ["id", "name", "trackIds", "rules"]) &&
    id(p.id) &&
    typeof p.name === "string" &&
    p.name.trim().length > 0 &&
    p.name.length <= 80 &&
    Array.isArray(p.trackIds) &&
    p.trackIds.length <= 2000 &&
    p.trackIds.every(trackId) &&
    unique(p.trackIds) &&
    (p.rules === undefined || (validRules(p.rules) && p.trackIds.length === 0))
  );
}
export function validPlaylistExchange(data) {
  return (
    !!data &&
    typeof data === "object" &&
    keys(data, ["format", "version", "playlist"]) &&
    data.format === "smallkan-playlist" &&
    data.version === 1 &&
    !!data.playlist &&
    typeof data.playlist === "object" &&
    keys(data.playlist, ["name", "trackIds", "rules"]) &&
    validPlaylist({
      ...data.playlist,
      id: "00000000-0000-4000-8000-000000000000",
    })
  );
}
