import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  FolderOpen,
  Heart,
  ListMusic,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import {
  audio,
  applyTransition,
  cancelFade,
  favorite,
  importFiles,
  lessons,
  loadDeck,
  notify,
  patch,
  save,
  state,
  useStudio,
} from "../studio";
import { Art } from "./Deck";
import { rank, transition } from "../../../../packages/intelligence/rules";
import {
  deckIDs,
  timeLabel,
  type Track,
} from "../../../../packages/music-library/types";
import { localTracks } from "../../../../packages/music-library/library";
export function ImportButton() {
  const ref = useRef<HTMLInputElement>(null),
    busy = useStudio((s) => s.importing);
  return (
    <>
      <input
        ref={ref}
        data-testid="import"
        type="file"
        accept="audio/*,.flac,.aif,.aiff,.m4a,.mp3,.wav"
        multiple
        hidden
        onChange={(e) => {
          void importFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <button
        className="import-btn"
        disabled={busy}
        onClick={() => ref.current?.click()}
      >
        <Plus size={14} />
        {busy ? "Importing…" : "Import tracks"}
      </button>
    </>
  );
}
export function Library({ full = false }: { full?: boolean }) {
  const tracks = useStudio((s) => s.tracks),
    fav = useStudio((s) => s.fav);
  useStudio((s) => s.rev);
  const [q, setQ] = useState(""),
    [tab, setTab] = useState("All tracks"),
    [sort, setSort] = useState(false),
    [filtered, setFiltered] = useState<string[] | null>(null);
  useEffect(() => {
    let active = true;
    if (window.localMusic && q.trim()) {
      localTracks(q)
        .then((ts) => {
          if (active) setFiltered(ts.map((t) => t.id));
        })
        .catch(() => {
          if (active) setFiltered(null);
        });
    } else setFiltered(null);
    return () => {
      active = false;
    };
  }, [q, tracks]);
  let rows = tracks.filter(
    (t) =>
      (filtered && t.source === "local"
        ? filtered.includes(t.id)
        : [t.title, t.artist, t.genre]
            .join(" ")
            .toLowerCase()
            .includes(q.toLowerCase())) &&
      (tab === "All tracks" ||
        (tab === "Favorites" ? fav.includes(t.id) : t.source === "local")),
  );
  if (sort)
    rows = rows.toSorted((a, b) => (a.bpm ?? Infinity) - (b.bpm ?? Infinity));
  return (
    <section
      className={"panel library " + (full ? "full" : "")}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        if (e.dataTransfer.files.length) {
          e.preventDefault();
          void importFiles(Array.from(e.dataTransfer.files));
        }
      }}
    >
      <div className="section-head">
        <h2>
          <ListMusic />
          Track library <em>{tracks.length}</em>
        </h2>
        <ImportButton />
      </div>
      <div className="library-tools">
        <div className="tabs">
          {["All tracks", "Favorites", "Imports"].map((s) => (
            <button
              key={s}
              className={s === tab ? "selected" : ""}
              onClick={() => setTab(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={13} />
          <input
            aria-label="Search tracks"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tracks"
          />
        </label>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th className="number">#</th>
              <th>Track title</th>
              {full && <th>Genre</th>}
              <th>
                <button className="thbtn" onClick={() => setSort(!sort)}>
                  BPM {sort ? "↑" : ""}
                </button>
              </th>
              <th>Key</th>
              <th>Time</th>
              <th>Load</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((t, i) => (
              <tr
                key={t.id}
                draggable
                onDragStart={(e) =>
                  e.dataTransfer.setData("smallkan/track", t.id)
                }
              >
                <td className="number">
                  <button
                    title={
                      fav.includes(t.id) ? "Remove favorite" : "Add favorite"
                    }
                    onClick={() => favorite(t.id)}
                  >
                    {fav.includes(t.id) ? (
                      <Heart size={13} fill="currentColor" />
                    ) : (
                      <>
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        <Heart className="hover-heart" size={13} />
                      </>
                    )}
                  </button>
                </td>
                <td>
                  <div className="table-track">
                    <Art src={t.art} size={32} />
                    <div>
                      <b>{t.title}</b>
                      <small>{t.artist}</small>
                    </div>
                  </div>
                </td>
                {full && <td>{t.genre}</td>}
                <td
                  className="mono"
                  title={[t.status, t.job?.state, t.job?.error]
                    .filter(Boolean)
                    .join(" · ")}
                >
                  {t.bpm?.toFixed(0) ?? "—"}
                </td>
                <td>
                  <span className="key-chip">
                    {t.key?.replace(" minor", "m").replace(" major", "") ?? "—"}
                  </span>
                </td>
                <td className="mono">{timeLabel(t.duration)}</td>
                <td>
                  <div className="load-buttons">
                    {deckIDs.map((id) => (
                      <button
                        className={
                          "deck-" +
                          id +
                          " " +
                          (audio.channels[id].track?.id === t.id
                            ? "loaded"
                            : "")
                        }
                        key={id}
                        aria-label={"Load " + t.title + " into Deck " + id}
                        title={"Load into Deck " + id}
                        onClick={() => loadDeck(id, t)}
                      >
                        {id}
                      </button>
                    ))}
                  </div>
                </td>
                <td>
                  <button
                    className="icon plain"
                    title={"Edit " + t.title + " metadata"}
                    onClick={() => patch({ dialog: "edit", edit: t })}
                  >
                    <MoreHorizontal size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <div className="empty">
            <FolderOpen size={23} />
            <p>
              {q
                ? "No matching tracks"
                : tab === "Favorites"
                  ? "Favorite a track using its row number."
                  : "Import audio to fill this collection."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
export function Copilot() {
  const s = useStudio(),
    a = audio.channels.A.track;
  const [ignored, setIgnored] = useState<string[]>([]),
    [vote, setVote] = useState("");
  const result = a
    ? rank(a, s.tracks).find((r) => !ignored.includes(a.id + r.track.id))
    : undefined;
  const feedback = (t: Track, like: boolean) => {
    if (!a) return;
    save("feedback." + a.id + "." + t.id, { accepted: like, at: Date.now() });
    setVote(like ? t.id : "");
    if (!like) setIgnored([...ignored, a.id + t.id]);
    notify("Feedback saved locally");
  };
  return (
    <aside className="panel copilot">
      <div className="section-head">
        <h2>
          <Sparkles className="purple" />
          AI Copilot
        </h2>
        <span className="local-tag">
          <i />
          Local
        </span>
      </div>
      {s.assist === "Manual" ? (
        <div className="copilot-content">
          <p>
            Manual control is on. Choose Learning or Assisted in settings to see
            suggestions.
          </p>
        </div>
      ) : (
        <div className="copilot-content">
          <span className="eyebrow">
            <span className="violet-line" />
            Next track
          </span>
          {result ? (
            <>
              <div className="candidate">
                <Art src={result.track.art} size={39} />
                <div>
                  <b>{result.track.title}</b>
                  <small>
                    {result.track.genre} · {result.track.bpm ?? "—"} BPM
                  </small>
                </div>
              </div>
              <p>
                {result.reasons.join(". ")}.{" "}
                {result.track.bpm && a?.bpm
                  ? "A short tempo adjustment keeps the pulse consistent."
                  : ""}
              </p>
              <div className="recommend-actions">
                <button onClick={() => loadDeck("B", result.track)}>
                  Load to B <ChevronRight size={13} />
                </button>
                <span>
                  <button
                    title="Helpful suggestion"
                    className={
                      "icon plain " + (vote === result.track.id ? "liked" : "")
                    }
                    onClick={() => feedback(result.track, true)}
                  >
                    <ThumbsUp size={13} />
                  </button>
                  <button
                    title="Skip this suggestion"
                    className="icon plain"
                    onClick={() => feedback(result.track, false)}
                  >
                    <ThumbsDown size={13} />
                  </button>
                </span>
              </div>
            </>
          ) : (
            <p>
              Load two tracks with BPM or key information for a local
              recommendation.
            </p>
          )}
          <div className="guide-card">
            <BookOpen size={17} />
            <strong>
              {s.learning ? "Current exercise" : "Your first mix"}
            </strong>
            <p>
              {s.learning
                ? lessons[s.lesson]?.[1]
                : "Learn the decks, match a beat, and blend two tracks."}
            </p>
            <button onClick={() => patch({ view: "DJ Academy" })}>
              {s.learning ? "View lesson" : "Open DJ Academy"}{" "}
              <ChevronRight size={13} />
            </button>
          </div>
          <small className="rule-note">Powered by local mixing rules</small>
        </div>
      )}
    </aside>
  );
}
export function Plan() {
  const s = useStudio(),
    a = audio.channels.A,
    b = audio.channels.B;
  const plan =
    a.track && b.track ? transition(a.track, b.track, a.settings.rate) : null;
  return (
    <>
      <p>
        Blend from <b>{a.track?.title}</b> into <b>{b.track?.title}</b>.
      </p>
      {plan ? (
        <>
          <ol>
            <li>
              Play Deck A. Move the crossfader toward A for a full-length blend.
            </li>
            <li>
              Match B to {plan.bpm.toFixed(1)} BPM (
              {((plan.rate - 1) * 100).toFixed(1)}%). Listen for the kick on
              both decks.
            </li>
            <li>
              Fade toward B over {plan.bars} bars, about{" "}
              {plan.seconds.toFixed(1)} seconds.
            </li>
          </ol>
          <p className="hint">
            The plan uses tempo and a 4/4 count. Check phrasing and vocals by
            ear.
          </p>
          <button
            className="primary"
            disabled={s.assist === "Manual" || !a.playing}
            onClick={() => void applyTransition()}
          >
            Approve and start blend
          </button>
          {!a.playing && <small>Start Deck A to enable the blend.</small>}
        </>
      ) : (
        <p>
          Automatic blends require constant-tempo tracks within 25% of each
          other. Use manual mixing with tempo-change grids.
        </p>
      )}
      {state().transitioning && (
        <button onClick={cancelFade}>Cancel blend</button>
      )}
    </>
  );
}
