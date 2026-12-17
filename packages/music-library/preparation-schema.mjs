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
  if (
    !data.playlists.every(
      (p) =>
        p &&
        id(p.id) &&
        typeof p.name === "string" &&
        p.name.trim().length > 0 &&
        p.name.length <= 80 &&
        Array.isArray(p.trackIds) &&
        p.trackIds.length <= 2000 &&
        p.trackIds.every(trackId) &&
        unique(p.trackIds),
    )
  )
    return false;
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
  return JSON.stringify(data).length <= 1024 * 1024;
}
