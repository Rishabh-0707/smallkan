import { useState } from "react";
import {
  maxArrangementBars,
  maxArrangementPatterns,
  maxArrangementTracks,
} from "../../../../packages/audio-engine/engine";
import {
  audio,
  changeArrangementTrackMix,
  editNamedArrangement,
  patternNameLimit,
  playPatternArrangement,
  readNamedArrangements,
  readPatternArrangement,
  readPatternLibrary,
  savePatternArrangement,
  stopPatternArrangement,
  type PatternArrangementEntry,
} from "../studio";

export function PatternArrangement({
  library,
  position,
  activeName,
  queuedName,
}: {
  library: ReturnType<typeof readPatternLibrary>;
  position: number | null;
  activeName: string | null;
  queuedName: string | null;
}) {
  const [draft, setDraft] = useState(readPatternArrangement);
  const [saved, setSaved] = useState(readNamedArrangements);
  const [name, setName] = useState("");
  const [savedKey, setSavedKey] = useState("");
  const [trackIndex, selectTrack] = useState(0);
  const selectedArrangement = saved.get(savedKey);
  const { tracks, loop } = draft;
  const { entries } = tracks[trackIndex];
  const [selected, setSelected] = useState("");
  const playing = position !== null;
  const missing = tracks.some((track) =>
    track.entries.some(({ key }) => !library.has(key)),
  );
  const totalBars = Math.max(
    ...tracks.map((track) =>
      track.entries.reduce((total, entry) => total + entry.bars, 0),
    ),
  );
  const mixer = playing ? audio.arrangementMixer : tracks;

  function update(next: PatternArrangementEntry[]) {
    updateDraft({
      ...draft,
      tracks: tracks.map((track, index) =>
        index === trackIndex ? { ...track, entries: next } : track,
      ),
    });
  }
  function updateDraft(next: typeof draft) {
    if (!savePatternArrangement(next)) return false;
    setDraft(next);
    selectTrack(Math.min(trackIndex, next.tracks.length - 1));
    return true;
  }
  function move(index: number, offset: number) {
    const next = [...entries];
    const [entry] = next.splice(index, 1);
    next.splice(index + offset, 0, entry);
    update(next);
  }

  return (
    <section className="panel" aria-labelledby="arrangement-heading">
      <div className="section-head">
        <h2 id="arrangement-heading">Pattern arrangement</h2>
        <button
          className="primary"
          disabled={!playing && (!totalBars || missing)}
          onClick={() =>
            playing
              ? stopPatternArrangement()
              : void playPatternArrangement(draft)
          }
        >
          {playing ? "Stop arrangement" : "Play arrangement"}
        </button>
      </div>
      <div className="form-body">
        <label>
          Arrangement name
          <input
            value={name}
            maxLength={patternNameLimit}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <div className="row pattern-library-actions">
          <button
            disabled={!name.trim() || !totalBars || missing}
            onClick={() => {
              if (!editNamedArrangement("add", name, draft)) return;
              setSaved(readNamedArrangements());
              setSavedKey(name.trim().toLowerCase());
              setName("");
            }}
          >
            Save as named arrangement
          </button>
          <button
            disabled={!selectedArrangement || !totalBars || missing}
            onClick={() => {
              if (
                selectedArrangement &&
                editNamedArrangement("update", selectedArrangement.name, draft)
              )
                setSaved(readNamedArrangements());
            }}
          >
            Update selected arrangement
          </button>
        </div>
        <label>
          Saved arrangements
          <select
            aria-label="Saved arrangements"
            value={savedKey}
            onChange={(event) => setSavedKey(event.target.value)}
          >
            <option value="">Choose a saved arrangement</option>
            {[...saved].map(([key, entry]) => (
              <option key={key} value={key}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>
        <div className="row pattern-library-actions">
          <button
            disabled={!selectedArrangement || playing}
            onClick={() => {
              if (selectedArrangement)
                updateDraft({
                  tracks: selectedArrangement.tracks,
                  loop: selectedArrangement.loop,
                });
            }}
          >
            Load selected arrangement
          </button>
          <button
            disabled={!selectedArrangement}
            onClick={() => {
              if (selectedArrangement)
                void playPatternArrangement(
                  selectedArrangement,
                  selectedArrangement.name,
                );
            }}
          >
            {playing ? "Queue saved arrangement" : "Play saved arrangement"}
          </button>
          <button
            disabled={!selectedArrangement}
            onClick={() => {
              if (
                !selectedArrangement ||
                !editNamedArrangement("delete", selectedArrangement.name, draft)
              )
                return;
              setSaved(readNamedArrangements());
              setSavedKey("");
            }}
          >
            Delete selected arrangement
          </button>
        </div>
        <div className="row">
          <label>
            <input
              type="checkbox"
              checked={loop}
              onChange={(event) =>
                updateDraft({ ...draft, loop: event.target.checked })
              }
            />
            Loop on playback
          </label>
        </div>
        <div className="row pattern-library-actions">
          <select
            aria-label="Track to edit"
            value={trackIndex}
            disabled={playing}
            onChange={(event) => selectTrack(Number(event.target.value))}
          >
            {tracks.map((_track, index) => (
              <option key={index} value={index}>
                Track {index + 1}
              </option>
            ))}
          </select>
          <button
            disabled={playing || tracks.length >= maxArrangementTracks}
            onClick={() => {
              if (
                updateDraft({
                  ...draft,
                  tracks: [
                    ...tracks,
                    { entries: [], muted: false, solo: false },
                  ],
                })
              )
                selectTrack(tracks.length);
            }}
          >
            Add track
          </button>
          <button
            disabled={playing || trackIndex === 0}
            onClick={() =>
              updateDraft({
                ...draft,
                tracks: tracks.filter((_track, index) => index !== trackIndex),
              })
            }
          >
            Remove track
          </button>
        </div>
        <div
          className="row pattern-library-actions"
          role="group"
          aria-label="Arrangement track mixer"
        >
          {mixer.map((track, index) => (
            <div className="row" key={index}>
              <b>Track {index + 1}</b>
              {(["muted", "solo"] as const).map((control) => (
                <button
                  key={control}
                  aria-label={`${control === "muted" ? "Mute" : "Solo"} track ${index + 1}`}
                  aria-pressed={track[control]}
                  className={track[control] ? "selected" : ""}
                  onClick={() => {
                    const on = !track[control];
                    if (playing) changeArrangementTrackMix(index, control, on);
                    else
                      updateDraft({
                        ...draft,
                        tracks: tracks.map((item, i) =>
                          i === index ? { ...item, [control]: on } : item,
                        ),
                      });
                  }}
                >
                  {control === "muted" ? "Mute" : "Solo"}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="row pattern-library-actions">
          <select
            aria-label="Pattern to add"
            value={library.has(selected) ? selected : ""}
            disabled={playing}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">Choose a saved pattern</option>
            {[...library].map(([key, entry]) => (
              <option key={key} value={key}>
                {entry.name}
              </option>
            ))}
          </select>
          <button
            disabled={
              playing ||
              !library.has(selected) ||
              entries.length >= maxArrangementPatterns
            }
            onClick={() =>
              update([
                ...entries,
                { id: crypto.randomUUID(), key: selected, bars: 1 },
              ])
            }
          >
            Add to arrangement
          </button>
        </div>
        {entries.length > 0 && (
          <ol className="arrangement-list" aria-label="Arrangement order">
            {entries.map(({ id, key, bars }, index) => (
              <li
                key={id}
                aria-current={
                  activeName === "Arrangement" &&
                  trackIndex === 0 &&
                  position === index + 1
                    ? "step"
                    : undefined
                }
              >
                <strong>
                  {library.get(key)?.name ?? `Missing pattern: ${key}`}
                </strong>
                <label className="row">
                  Bars
                  <select
                    aria-label={`Bars for entry ${index + 1}`}
                    value={bars}
                    disabled={playing}
                    onChange={(e) => {
                      const bars = Number(e.target.value);
                      update(
                        entries.map((entry) =>
                          entry.id === id ? { ...entry, bars } : entry,
                        ),
                      );
                    }}
                  >
                    {Array.from({ length: maxArrangementBars }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="row pattern-library-actions">
                  <button
                    aria-label={`Move entry ${index + 1} up`}
                    disabled={playing || index === 0}
                    onClick={() => move(index, -1)}
                  >
                    Up
                  </button>
                  <button
                    aria-label={`Move entry ${index + 1} down`}
                    disabled={playing || index === entries.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    Down
                  </button>
                  <button
                    aria-label={`Remove entry ${index + 1}`}
                    disabled={playing}
                    onClick={() =>
                      update(entries.filter((entry) => entry.id !== id))
                    }
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
        <output aria-label="Arrangement status">
          {activeName
            ? position
              ? `${activeName} · Playing entry ${position}`
              : `${activeName} · Playing other tracks`
            : queuedName
              ? `Waiting for next bar`
              : `${totalBars} ${totalBars === 1 ? "bar" : "bars"}`}
        </output>
        {queuedName && (
          <output aria-label="Queued arrangement">{queuedName}</output>
        )}
        {missing && <small>Remove missing patterns before playing.</small>}
      </div>
    </section>
  );
}
