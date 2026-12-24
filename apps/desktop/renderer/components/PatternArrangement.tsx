import { useState } from "react";
import {
  maxArrangementBars,
  maxArrangementPatterns,
} from "../../../../packages/audio-engine/engine";
import {
  playPatternArrangement,
  readPatternArrangement,
  readPatternLibrary,
  savePatternArrangement,
  stopPatternArrangement,
  type PatternArrangementEntry,
} from "../studio";

export function PatternArrangement({
  library,
  position,
}: {
  library: ReturnType<typeof readPatternLibrary>;
  position: number | null;
}) {
  const [entries, setEntries] = useState(readPatternArrangement);
  const [selected, setSelected] = useState("");
  const playing = position !== null;
  const missing = entries.some(({ key }) => !library.has(key));
  const totalBars = entries.reduce((total, entry) => total + entry.bars, 0);

  function update(next: PatternArrangementEntry[]) {
    if (savePatternArrangement(next)) setEntries(next);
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
          disabled={!playing && (!entries.length || missing)}
          onClick={() =>
            playing
              ? stopPatternArrangement()
              : void playPatternArrangement(entries)
          }
        >
          {playing ? "Stop arrangement" : "Play arrangement"}
        </button>
      </div>
      <div className="form-body">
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
                aria-current={position === index + 1 ? "step" : undefined}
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
          {position === 0
            ? "Waiting for next bar"
            : playing
              ? `Playing entry ${position} of ${entries.length}`
              : `${totalBars} ${totalBars === 1 ? "bar" : "bars"}`}
        </output>
        {missing && <small>Remove missing patterns before playing.</small>}
      </div>
    </section>
  );
}
