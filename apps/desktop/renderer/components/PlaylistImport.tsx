import { useRef, useState, useEffect } from "react";
import type { Playlist } from "../../../../packages/music-library/preparation-types";
import { decodePlaylist } from "../../../../packages/music-library/playlists";
import {
  parsePlaylistText,
  referenceName,
  type TextPlaylist,
} from "../../../../packages/music-library/playlist-text.mjs";
import {
  state,
  importPlaylistMedia,
  changePreparation,
  notify,
  message,
} from "../studio";
export function PlaylistImport({
  ready,
  onImported,
}: {
  ready: boolean;
  onImported: (id: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null),
    media = useRef<HTMLInputElement>(null),
    generation = useRef(0);
  const [draft, setDraft] = useState<TextPlaylist | null>(null),
    [busy, setBusy] = useState(false);
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  const commit = async (playlist: Playlist) => {
    if (await changePreparation({ type: "create", playlist })) {
      onImported(playlist.id);
      setDraft(null);
      const missing = playlist.trackIds.filter(
        (id) => !state().tracks.some((t) => t.id === id),
      ).length;
      notify(
        "Playlist imported" +
          (missing ? ` · ${missing} unavailable references retained` : ""),
      );
    }
  };
  const load = async (file: File) => {
    const token = ++generation.current;
    setDraft(null);
    setBusy(true);
    try {
      if (file.size > 1024 * 1024) throw Error("Playlist exceeds 1 MiB");
      const text = await file.text();
      if (token !== generation.current) return;
      const extension = file.name.split(".").at(-1)?.toLowerCase();
      if (extension === "json") {
        await commit(decodePlaylist(text, crypto.randomUUID()));
        return;
      }
      if (!["m3u", "m3u8", "pls"].includes(extension ?? ""))
        throw Error("Choose JSON, M3U, M3U8 or PLS");
      const parsed = parsePlaylistText(
        text,
        extension === "pls" ? "pls" : "m3u",
        file.name.replace(/\.[^.]+$/, "").slice(0, 80),
      );
      if (parsed.entries.every((e) => e.id)) {
        await commit({
          id: crypto.randomUUID(),
          name: parsed.name,
          trackIds: [...new Set(parsed.entries.map((e) => e.id!))],
        });
      } else setDraft(parsed);
    } catch (error) {
      notify(message(error));
    } finally {
      setBusy(false);
    }
  };
  const resolve = async (files: File[]) => {
    if (!draft || busy) return;
    if (state().importing) {
      notify("Finish the current media import first");
      return;
    }
    const token = generation.current;
    setBusy(true);
    try {
      if (files.length > 2000) throw Error("Choose at most 2,000 media files");
      const unresolved = draft.entries.filter((e) => !e.id),
        names = new Map<string, string>();
      for (const entry of unresolved) {
        const name = referenceName(entry.reference)!;
        const previous = names.get(name);
        if (previous && previous !== entry.reference)
          throw Error(
            "Ambiguous duplicate filenames. Use unique media filenames in the playlist.",
          );
        names.set(name, entry.reference);
      }
      const picked = new Map<string, File>();
      for (const file of files) {
        if (picked.has(file.name)) throw Error("Duplicate selected filenames");
        picked.set(file.name, file);
      }
      for (const name of names.keys())
        if (!picked.has(name))
          throw Error("Select every unresolved media file, including " + name);
      const ids = await importPlaylistMedia(
        [...names.keys()].map((name) => picked.get(name)!),
        () => token === generation.current,
      );
      const resolved = new Map(
        [...names].map(([name, ref]) => [ref, ids.get(name)!]),
      );
      if (token !== generation.current) return;
      await commit({
        id: crypto.randomUUID(),
        name: draft.name,
        trackIds: [
          ...new Set(
            draft.entries.map((e) => e.id ?? resolved.get(e.reference)!),
          ),
        ],
      });
    } catch (error) {
      notify(message(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <input
        ref={input}
        data-testid="playlist-import"
        type="file"
        accept=".json,.m3u,.m3u8,.pls"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void load(file);
        }}
      />
      <button disabled={!ready || busy} onClick={() => input.current?.click()}>
        Import playlist
      </button>
      {draft && (
        <div className="playlist-draft">
          <strong>
            {draft.name} · {draft.entries.filter((e) => !e.id).length}{" "}
            unresolved media references
          </strong>
          <p>
            Choose the referenced audio files to import this playlist. Locations
            are shown as text and are never opened automatically. The draft
            lasts until you leave this view. Cancel preserves audio already
            imported.
          </p>
          <ul>
            {draft.entries
              .filter((e) => !e.id)
              .map((e, i) => (
                <li key={i}>{e.reference}</li>
              ))}
          </ul>
          <input
            ref={media}
            data-testid="playlist-media"
            type="file"
            multiple
            accept="audio/*,.wav,.mp3,.flac,.m4a,.aif,.aiff"
            hidden
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              void resolve(files);
            }}
          />
          <button disabled={busy} onClick={() => media.current?.click()}>
            Resolve playlist audio
          </button>
          <button
            onClick={() => {
              generation.current++;
              setDraft(null);
            }}
          >
            Cancel playlist import
          </button>
        </div>
      )}
    </>
  );
}
