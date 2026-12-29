import { useState } from "react";
import { ArrangementAutomation, type AutomationChange } from "./ArrangementAutomation";
import {
  maxArrangementBars,
  maxArrangementPatterns,
  maxArrangementTracks,
  normalizeArrangementTrackMix,
  type ArrangementTrackMix,
} from "../../../../packages/audio-engine/engine";
import {
  audio,
  changeArrangementTrackMix,
  downloadArrangementMidi,
  editNamedArrangement,
  launchPerformanceScene,
  patternNameLimit,
  playPatternArrangement,
  readNamedArrangements,
  readPatternArrangement,
  readPatternLibrary,
  savePatternArrangement,
  saveLiveArrangementMix,
  stopPatternArrangement,
  type PatternArrangementEntry,
} from "../studio";

type TrackAutomationHistory = { undo: AutomationChange[]; redo: AutomationChange[] };
const emptyAutomationHistory: TrackAutomationHistory = { undo: [], redo: [] };
const automationHistoryLimit = 64;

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
  const [automationHistory, setAutomationHistory] = useState<Record<number, TrackAutomationHistory>>({});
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
  const history = automationHistory[trackIndex] ?? emptyAutomationHistory;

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
  function applyAutomationChange({ before, after }: AutomationChange) {
    if (
      playing ||
      (before && after && before.bar === after.bar &&
        before.control === after.control && before.value === after.value)
    )
      return false;
    const points = tracks[trackIndex].automation;
    if (before && !points.includes(before)) return false;
    const automation = points.filter((point) => point !== before);
    if (after) {
      if (automation.some((point) => point.bar === after.bar && point.control === after.control))
        return false;
      automation.push(after);
    }
    automation.sort((a, b) => a.bar - b.bar);
    return updateDraft({
      ...draft,
      tracks: tracks.map((track, index) => index === trackIndex ? { ...track, automation } : track),
    });
  }
  function recordAutomationEdit(change: AutomationChange) {
    if (!applyAutomationChange(change)) return false;
    setAutomationHistory({
      ...automationHistory,
      [trackIndex]: { undo: [...history.undo, change].slice(-automationHistoryLimit), redo: [] },
    });
    return true;
  }
  function replayAutomationEdit(direction: "undo" | "redo") {
    const change = history[direction].at(-1);
    if (!change) return;
    const edit = direction === "undo" ? { before: change.after, after: change.before } : change;
    if (!applyAutomationChange(edit)) return;
    const remaining = history[direction].slice(0, -1);
    const next = direction === "undo"
      ? { undo: remaining, redo: [...history.redo, change] }
      : { undo: [...history.undo, change], redo: remaining };
    setAutomationHistory({ ...automationHistory, [trackIndex]: next });
    return edit;
  }
  function move(index: number, offset: number) {
    const next = [...entries];
    const [entry] = next.splice(index, 1);
    next.splice(index + offset, 0, entry);
    update(next);
  }
  function updateMix<K extends keyof ArrangementTrackMix>(
    index: number,
    control: K,
    value: ArrangementTrackMix[K],
  ) {
    if (playing) changeArrangementTrackMix(index, control, value);
    else
      updateDraft({
        ...draft,
        tracks: tracks.map((track, i) =>
          i === index ? { ...track, [control]: value } : track,
        ),
      });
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
        {saved.size > 0 && (
          <section className="scene-launcher" aria-label="Live scenes">
            <h3>Live scenes</h3>
            <div className="scene-pads">
              {[...saved].map(([key, scene]) => {
                const queued = queuedName === scene.name;
                const active = activeName === scene.name;
                return (
                  <button
                    key={key}
                    aria-label={`Launch scene ${scene.name}`}
                    className={queued || active ? "primary" : undefined}
                    disabled={queued || scene.tracks.some((track) =>
                      track.entries.some((entry) => !library.has(entry.key)),
                    )}
                    onClick={() => launchPerformanceScene(key)}
                  >
                    {scene.name}
                    {queued && <small>Queued</small>}
                    {active && !queued && <small>Playing</small>}
                  </button>
                );
              })}
            </div>
          </section>
        )}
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
          <button disabled={playing || !totalBars || missing} onClick={() => downloadArrangementMidi(draft)}>
            Export draft as MIDI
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
              if (
                selectedArrangement && updateDraft({
                  tracks: selectedArrangement.tracks,
                  loop: selectedArrangement.loop,
                })
              ) setAutomationHistory({});
            }}
          >
            Load selected arrangement
          </button>
          <button disabled={playing || !selectedArrangement}
            onClick={() => { if (selectedArrangement) downloadArrangementMidi(selectedArrangement, selectedArrangement.name); }}>
            Export selected arrangement as MIDI
          </button>
          <button
            disabled={!selectedArrangement}
            onClick={() => {
              if (selectedArrangement)
                void playPatternArrangement(
                  selectedArrangement,
                  selectedArrangement.name,
                  savedKey,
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
                    { entries: [], automation: [], automationMode: "step", ...normalizeArrangementTrackMix() },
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
            onClick={() => {
              if (
                updateDraft({
                  ...draft,
                  tracks: tracks.filter((_track, index) => index !== trackIndex),
                })
              ) {
                setAutomationHistory(Object.fromEntries(
                  Object.entries(automationHistory).flatMap(([key, item]) => {
                    const index = Number(key);
                    return index === trackIndex ? [] : [[index > trackIndex ? index - 1 : index, item]];
                  }),
                ));
              }
            }}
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
            <div className="row pattern-library-actions" key={index}>
              <b>Track {index + 1}</b>
              <label>
                Volume {Math.round(track.volume * 100)}%
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={track.volume}
                  aria-label={`Volume track ${index + 1}`}
                  onChange={(event) =>
                    updateMix(index, "volume", event.target.valueAsNumber)
                  }
                />
              </label>
              <label>
                Pan{" "}
                {track.pan === 0
                  ? "Center"
                  : `${Math.round(Math.abs(track.pan) * 100)}% ${track.pan < 0 ? "left" : "right"}`}
                <input
                  type="range"
                  min="-1"
                  max="1"
                  step="0.01"
                  value={track.pan}
                  aria-label={`Pan track ${index + 1}`}
                  onChange={(event) =>
                    updateMix(index, "pan", event.target.valueAsNumber)
                  }
                />
              </label>
              {(["muted", "solo"] as const).map((control) => (
                <button
                  key={control}
                  aria-label={`${control === "muted" ? "Mute" : "Solo"} track ${index + 1}`}
                  aria-pressed={track[control]}
                  className={track[control] ? "selected" : ""}
                  onClick={() => updateMix(index, control, !track[control])}
                >
                  {control === "muted" ? "Mute" : "Solo"}
                </button>
              ))}
            </div>
          ))}
          {activeName && (
            <button
              onClick={() => {
                const result = saveLiveArrangementMix(draft);
                if (!result) return;
                setDraft(result.draft);
                setSaved(result.saved);
              }}
            >
              Save live volume and pan
            </button>
          )}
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
        <ArrangementAutomation
          key={trackIndex}
          points={tracks[trackIndex].automation}
          mode={tracks[trackIndex].automationMode}
          bars={entries.reduce((total, entry) => total + entry.bars, 0)}
          disabled={playing}
          onEdit={recordAutomationEdit}
          canUndo={history.undo.length > 0}
          canRedo={history.redo.length > 0}
          onReplay={replayAutomationEdit}
          onModeChange={(automationMode) => updateDraft({
            ...draft,
            tracks: tracks.map((track, index) => index === trackIndex ? { ...track, automationMode } : track),
          })}
        />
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
