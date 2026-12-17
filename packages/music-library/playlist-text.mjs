// De facto syntax references: https://gonze.com/playlists/playlist-format-survey.html
const validId = (id) =>
  typeof id === "string" && /^(?:[a-f0-9]{64}|practice-[0-9]{1,6})$/.test(id);
const size = (text) =>
  typeof text === "string" &&
  new TextEncoder().encode(text).length <= 1024 * 1024;
function reference(value) {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.length > 4096 ||
    /[\u0000-\u001f\u007f]/.test(value)
  )
    throw Error("Invalid playlist reference");
  const ref = value.trim();
  if (/^smallkan:track:/.test(ref)) {
    if (!validId(ref.slice(15))) throw Error("Invalid track identity");
    return ref;
  }
  if (/^(?:\\\\|\/\/)/.test(ref))
    throw Error("Network playlist locations are unsupported");
  if (/^[a-z][a-z0-9+.-]*:/i.test(ref) && !/^[a-z]:[\\/]/i.test(ref)) {
    if (!/^file:/i.test(ref))
      throw Error("Streaming and remote playlist locations are unsupported");
    let url;
    try {
      url = new URL(ref);
    } catch {
      throw Error("Invalid file URL");
    }
    if (url.hostname && url.hostname !== "localhost")
      throw Error("Network file URLs are unsupported");
  }
  return ref;
}
export function referenceName(ref) {
  ref = reference(ref);
  if (/^file:/i.test(ref)) {
    try {
      ref = decodeURIComponent(new URL(ref).pathname);
    } catch {
      throw Error("Invalid file URL encoding");
    }
  }
  return ref.replace(/\\/g, "/").split("/").at(-1);
}
export function parsePlaylistText(
  text,
  format,
  fallback = "Imported playlist",
) {
  if (!size(text)) throw Error("Playlist exceeds 1 MiB");
  if (!["m3u", "pls"].includes(format))
    throw Error("Unsupported playlist format");
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/);
  if (lines.length > 12000) throw Error("Too many playlist lines");
  let name = fallback.slice(0, 80).trim() || "Imported playlist";
  const entries = [];
  if (format === "m3u") {
    let id;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      if (line.startsWith("#EXT-X-"))
        throw Error("HLS playlists are unsupported");
      if (line.startsWith("#PLAYLIST:")) {
        name = line.slice(10).slice(0, 80).trim() || name;
        continue;
      }
      if (line.startsWith("#SMALLKAN-ID:")) {
        if (id || !validId(line.slice(13)))
          throw Error("Invalid track identity");
        id = line.slice(13);
        continue;
      }
      if (line.startsWith("#")) continue;
      const ref = reference(line);
      entries.push({
        reference: ref,
        ...(id
          ? { id }
          : ref.startsWith("smallkan:track:")
            ? { id: ref.slice(15) }
            : {}),
      });
      id = undefined;
    }
    if (id) throw Error("Orphan track identity");
  } else {
    const fields = new Map();
    let header = false;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || /^[;#]/.test(line)) continue;
      if (!header) {
        if (line.toLowerCase() !== "[playlist]")
          throw Error("PLS requires [playlist]");
        header = true;
        continue;
      }
      const split = line.indexOf("=");
      if (split < 1) throw Error("Invalid PLS field");
      const key = line.slice(0, split).trim().toLowerCase(),
        value = line.slice(split + 1).trim();
      if (fields.has(key)) throw Error("Duplicate PLS field");
      fields.set(key, value);
    }
    if (!header || (fields.has("version") && fields.get("version") !== "2"))
      throw Error("Unsupported PLS version");
    if (fields.has("x-smallkan-name"))
      name = fields.get("x-smallkan-name").slice(0, 80).trim() || name;
    const files = [...fields.keys()].filter((k) => /^file\d+$/.test(k));
    const count = fields.has("numberofentries")
      ? Number(fields.get("numberofentries"))
      : files.length;
    if (
      !Number.isInteger(count) ||
      count < 0 ||
      count > 2000 ||
      files.length !== count
    )
      throw Error("Invalid PLS entry count");
    for (let n = 1; n <= count; n++) {
      const ref = reference(fields.get("file" + n));
      const id = fields.get("smallkanid" + n);
      if (id !== undefined && !validId(id))
        throw Error("Invalid track identity");
      entries.push({
        reference: ref,
        ...(id
          ? { id }
          : ref.startsWith("smallkan:track:")
            ? { id: ref.slice(15) }
            : {}),
      });
    }
  }
  if (entries.length > 2000) throw Error("Playlist exceeds 2,000 entries");
  return { name, entries };
}
export function encodePlaylistText(name, entries, format) {
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 80 ||
    !Array.isArray(entries) ||
    entries.length > 2000
  )
    throw Error("Invalid playlist");
  const clean = name.replace(/[\r\n\u0000]/g, " ");
  const lines =
    format === "m3u"
      ? ["#EXTM3U", "#PLAYLIST:" + clean]
      : format === "pls"
        ? ["[playlist]", "X-Smallkan-Name=" + clean]
        : null;
  if (!lines) throw Error("Unsupported playlist format");
  entries.forEach((entry, i) => {
    const ref = reference(entry.reference);
    if (entry.id !== undefined && !validId(entry.id))
      throw Error("Invalid track identity");
    if (format === "m3u") {
      if (entry.id) lines.push("#SMALLKAN-ID:" + entry.id);
      lines.push(ref);
    } else {
      lines.push(`File${i + 1}=${ref}`);
      if (entry.id) lines.push(`SmallkanId${i + 1}=${entry.id}`);
      lines.push(`Length${i + 1}=-1`);
    }
  });
  if (format === "pls")
    lines.push(`NumberOfEntries=${entries.length}`, "Version=2");
  const text = lines.join("\n") + "\n";
  if (!size(text)) throw Error("Playlist exceeds 1 MiB");
  return text;
}
