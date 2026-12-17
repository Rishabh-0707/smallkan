import { useState } from "react";
import type { Playlist } from "../../../../packages/music-library/preparation-types";
import { validRules } from "../../../../packages/music-library/preparation-schema.mjs";
import { changePreparation } from "../studio";
export function SmartPlaylist({
  playlist,
  ready,
}: {
  playlist: Playlist;
  ready: boolean;
}) {
  const [rules, setRules] = useState(playlist.rules!);
  const valid = validRules(rules);
  return (
    <form
      className="collection-tools smart-rules"
      aria-label="Smart playlist rules"
      onSubmit={async (e) => {
        e.preventDefault();
        if (valid)
          await changePreparation({ type: "rules", id: playlist.id, rules });
      }}
    >
      <label>
        Text contains
        <input
          aria-label="Smart text"
          maxLength={100}
          value={rules.text}
          onChange={(e) => setRules({ ...rules, text: e.target.value })}
        />
      </label>
      <label>
        Genre contains
        <input
          aria-label="Smart genre"
          maxLength={80}
          value={rules.genre}
          onChange={(e) => setRules({ ...rules, genre: e.target.value })}
        />
      </label>
      <label>
        Minimum BPM
        <input
          aria-label="Smart minimum BPM"
          type="number"
          min={30}
          max={300}
          step="any"
          value={rules.minBpm ?? ""}
          onChange={(e) =>
            setRules({
              ...rules,
              minBpm: e.target.value === "" ? null : Number(e.target.value),
            })
          }
        />
      </label>
      <label>
        Maximum BPM
        <input
          aria-label="Smart maximum BPM"
          type="number"
          min={30}
          max={300}
          step="any"
          value={rules.maxBpm ?? ""}
          onChange={(e) =>
            setRules({
              ...rules,
              maxBpm: e.target.value === "" ? null : Number(e.target.value),
            })
          }
        />
      </label>
      <label>
        Source
        <select
          aria-label="Smart source"
          value={rules.source}
          onChange={(e) =>
            setRules({
              ...rules,
              source: e.target.value as typeof rules.source,
            })
          }
        >
          <option value="all">All sources</option>
          <option value="local">Local imports</option>
          <option value="practice">Practice tracks</option>
        </select>
      </label>
      <label>
        Order
        <select
          aria-label="Smart order"
          value={rules.sort}
          onChange={(e) =>
            setRules({ ...rules, sort: e.target.value as typeof rules.sort })
          }
        >
          <option value="library">Library order</option>
          <option value="title">Title</option>
          <option value="bpm">BPM ascending</option>
        </select>
      </label>
      <label>
        Maximum tracks
        <input
          aria-label="Smart limit"
          type="number"
          min={1}
          max={2000}
          value={rules.limit}
          onChange={(e) =>
            setRules({ ...rules, limit: Number(e.target.value) })
          }
        />
      </label>
      <label>
        <input
          aria-label="Smart favorites only"
          type="checkbox"
          checked={rules.favoritesOnly}
          onChange={(e) =>
            setRules({ ...rules, favoritesOnly: e.target.checked })
          }
        />{" "}
        Favorites only
      </label>
      <button disabled={!ready || !valid}>Save rules</button>
      <p className="collection-note">
        All rules must match. Text and genre use case-insensitive matching. A
        BPM bound excludes unknown tempos. Results update when metadata,
        favorites or library tracks change. Imported rules use this device's
        library and favorites.
      </p>
      {!valid && (
        <p role="alert">
          Use BPM 30–300 in ascending order and a track limit of 1–2000.
        </p>
      )}
    </form>
  );
}
