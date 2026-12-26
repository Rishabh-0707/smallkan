import { PlaylistImport } from "./PlaylistImport";
import { SmartPlaylist } from "./SmartPlaylist";
import {
  playlistTrackIds,
  defaultRules,
  exportPlaylist,
} from "../../../../packages/music-library/playlists";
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
  changePreparation,
  loadNext,
  armQueue,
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
    fav = useStudio((s) => s.fav),
    prep = useStudio((s) => s.preparation),
    ready = useStudio((s) => s.prepReady),
    queueLoading = useStudio((s) => s.queueLoading),
    autoQueue = useStudio((s) => s.autoQueue),
    autoQueueBusy = useStudio((s) => s.autoQueueBusy),
    queueBlend = useStudio((s) => s.queueBlend),
    queuePhrase = useStudio((s) => s.queuePhrase);
  useStudio((s) => s.rev);
  const [q, setQ] = useState(""),
    [tab, setTab] = useState("All tracks"),
    [name, setName] = useState(""),
    [exportFormat, setExportFormat] = useState<"json" | "m3u" | "pls">("json"),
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
  const playlist = prep.playlists.find((p) => tab === p.id);
  const ordered =
    tab === "Queue"
      ? prep.queue.map((q) => q.trackId)
      : tab === "Recently played"
        ? prep.recent.map((e) => e.trackId)
        : playlist
          ? playlistTrackIds(playlist, tracks, fav)
          : undefined;
  const byId = new Map(tracks.map((track) => [track.id, track]));
  const collection = ordered
    ? ordered.flatMap((id) => {
        const track = byId.get(id);
        return track ? [track] : [];
      })
    : tracks;
  let rows = collection.filter(
    (t) =>
      (filtered && t.source === "local"
        ? filtered.includes(t.id)
        : [t.title, t.artist, t.genre]
            .join(" ")
            .toLowerCase()
            .includes(q.toLowerCase())) &&
      (!!ordered ||
        tab === "All tracks" ||
        (tab === "Favorites" ? fav.includes(t.id) : t.source === "local")),
  );
  if (sort && !ordered)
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
          {[
            "All tracks",
            "Favorites",
            "Imports",
            "Queue",
            "Recently played",
          ].map((s) => (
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
      <div className="collection-tools">
        <PlaylistImport
          ready={ready}
          onImported={(id) => {
            setTab(id);
            setName("");
          }}
        />
        <select
          aria-label="Playlist"
          value={playlist?.id ?? ""}
          onChange={(e) => {
            setTab(e.target.value || "All tracks");
            setName("");
          }}
        >
          <option value="">Choose playlist</option>
          {prep.playlists.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          aria-label="Playlist name"
          placeholder={playlist?.name ?? "New playlist name"}
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          disabled={!ready || !name.trim()}
          onClick={async () => {
            const id = crypto.randomUUID();
            if (
              await changePreparation({
                type: "create",
                playlist: { id, name, trackIds: [] },
              })
            ) {
              setTab(id);
              setName("");
            }
          }}
        >
          Create playlist
        </button>
        <button
          disabled={!ready || !name.trim()}
          onClick={async () => {
            const id = crypto.randomUUID();
            if (
              await changePreparation({
                type: "create",
                playlist: { id, name, trackIds: [], rules: defaultRules() },
              })
            ) {
              setTab(id);
              setName("");
            }
          }}
        >
          Create smart playlist
        </button>
        {playlist && (
          <>
            <button
              disabled={!ready || !name.trim()}
              onClick={async () => {
                if (
                  await changePreparation({
                    type: "rename",
                    id: playlist.id,
                    name,
                  })
                )
                  setName("");
              }}
            >
              Rename playlist
            </button>
            <button
              disabled={!ready}
              onClick={async () => {
                if (
                  await changePreparation({ type: "delete", id: playlist.id })
                )
                  setTab("All tracks");
              }}
            >
              Delete playlist
            </button>
            <select
              aria-label="Playlist export format"
              value={exportFormat}
              onChange={(e) =>
                setExportFormat(e.target.value as typeof exportFormat)
              }
            >
              <option value="json">smallkan JSON</option>
              <option value="m3u">M3U8</option>
              <option value="pls">PLS</option>
            </select>
            <button
              disabled={!ready}
              onClick={async () => {
                try {
                  if (await exportPlaylist(playlist, exportFormat, tracks, fav))
                    notify("Playlist exported");
                } catch (error) {
                  notify(
                    error instanceof Error
                      ? error.message
                      : "Cannot export playlist",
                  );
                }
              }}
            >
              Export playlist
            </button>
          </>
        )}
        {tab === "Queue" && (
          <label>
            Automatic progression{" "}
            <select
              aria-label="Automatic queue progression"
              value={autoQueue ?? "off"}
              disabled={!ready || (!!queueLoading && !autoQueueBusy)}
              onChange={(e) =>
                armQueue(
                  e.target.value === "off"
                    ? null
                    : (e.target.value as "A" | "B"),
                )
              }
            >
              <option value="off">Off</option>
              <option value="A" disabled={autoQueueBusy}>
                Deck A
              </option>
              <option value="B" disabled={autoQueueBusy}>
                Deck B
              </option>
            </select>
            {autoQueueBusy && <small> Loading next…</small>}
          </label>
        )}
        {tab === "Queue" && (
          <label>
            Handoff{" "}
            <select
              aria-label="Queue handoff"
              value={queueBlend}
              onChange={(e) => armQueue(null, Number(e.target.value))}
            >
              <option value={-1}>Sequential</option>
              <option value={0}>Preloaded gapless</option>
              <option value={2}>2-second crossfade</option>
              <option value={4}>4-second crossfade</option>
            </select>
          </label>
        )}
        {tab === "Queue" && queueBlend >= 0 && (
          <label>
            <input
              type="checkbox"
              checked={queuePhrase}
              onChange={(e) => armQueue(null, queueBlend, e.target.checked)}
            />{" "}
            Align 4-bar phrases
          </label>
        )}
        {tab === "Queue" &&
          deckIDs.map((id) => (
            <button
              key={id}
              disabled={
                !ready || !!queueLoading || autoQueueBusy || !prep.queue.length
              }
              onClick={() => void loadNext(id)}
            >
              Load next into Deck {id}
            </button>
          ))}
      </div>
      {playlist?.rules && (
        <SmartPlaylist key={playlist.id} playlist={playlist} ready={ready} />
      )}
      {tab === "Queue" && (
        <p className="collection-note">
          Load next replaces the selected deck and leaves it paused. Successful
          loads remove the queue entry. Automatic progression starts the next
          track on a natural ending of the chosen deck. Loops keep playing;
          sequential loading can leave a gap. Preloaded modes alternate decks,
          use an idle destination, and take control of the crossfader. Phrase
          alignment uses Follow master and the decks’ first beats, and can
          skip part of an intro.
          Media must decode before the deadline. Progression reopens off.
        </p>
      )}
      {playlist && (
        <p className="collection-note">
          Playlist edits preserve your audio files. JSON keeps smart rules;
          M3U/PLS export a snapshot. Desktop text exports use local file URLs.
          Browser text exports use smallkan identities.
        </p>
      )}
      {ordered
        ?.filter((id) => !byId.has(id))
        .map((id) => (
          <div className="collection-tools" key={id}>
            Unavailable track · {id}
            <button
              onClick={() =>
                void changePreparation(
                  playlist
                    ? { type: "remove", id: playlist.id, trackId: id }
                    : {
                        type: "dequeue",
                        id: prep.queue.find((q) => q.trackId === id)?.id ?? "",
                      },
                )
              }
              disabled={!ready || tab === "Recently played"}
            >
              Remove unavailable entry
            </button>
          </div>
        ))}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th className="number">#</th>
              <th>Track title</th>
              {full && <th>Genre</th>}
              <th>
                <button
                  className="thbtn"
                  disabled={!!ordered}
                  onClick={() => setSort(!sort)}
                >
                  BPM {sort ? "↑" : ""}
                </button>
              </th>
              <th>Key</th>
              <th>Time</th>
              <th>Load</th>
              <th>Set preparation</th>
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
                  <div className="preparation-actions">
                    <button
                      aria-label={"Queue " + t.title}
                      disabled={
                        !ready || prep.queue.some((q) => q.trackId === t.id)
                      }
                      onClick={() =>
                        void changePreparation({
                          type: "enqueue",
                          item: { id: crypto.randomUUID(), trackId: t.id },
                        })
                      }
                    >
                      + Queue
                    </button>
                    <select
                      aria-label={"Add " + t.title + " to playlist"}
                      disabled={!ready || !prep.playlists.length}
                      value=""
                      onChange={(e) => {
                        if (e.target.value)
                          void changePreparation({
                            type: "add",
                            id: e.target.value,
                            trackId: t.id,
                          });
                      }}
                    >
                      <option value="">+ Playlist</option>
                      {prep.playlists.map((p) => (
                        <option
                          key={p.id}
                          value={p.id}
                          disabled={!!p.rules || p.trackIds.includes(t.id)}
                        >
                          {p.name}
                        </option>
                      ))}
                    </select>
                    {((playlist && !playlist.rules) || tab === "Queue") && (
                      <>
                        {([-1, 1] as const).map((direction) => (
                          <button
                            key={direction}
                            aria-label={
                              (direction === -1 ? "Move up " : "Move down ") +
                              t.title
                            }
                            disabled={
                              !ready ||
                              ordered?.indexOf(t.id) ===
                                (direction === -1
                                  ? 0
                                  : (ordered?.length ?? 0) - 1)
                            }
                            onClick={() =>
                              void changePreparation(
                                playlist
                                  ? {
                                      type: "move",
                                      id: playlist.id,
                                      trackId: t.id,
                                      direction,
                                    }
                                  : {
                                      type: "moveQueue",
                                      id: prep.queue.find(
                                        (q) => q.trackId === t.id,
                                      )!.id,
                                      direction,
                                    },
                              )
                            }
                          >
                            {direction === -1 ? "↑" : "↓"}
                          </button>
                        ))}
                        <button
                          aria-label={"Remove " + t.title + " from collection"}
                          disabled={!ready}
                          onClick={() =>
                            void changePreparation(
                              playlist
                                ? {
                                    type: "remove",
                                    id: playlist.id,
                                    trackId: t.id,
                                  }
                                : {
                                    type: "dequeue",
                                    id: prep.queue.find(
                                      (q) => q.trackId === t.id,
                                    )!.id,
                                  },
                            )
                          }
                        >
                          Remove
                        </button>
                      </>
                    )}
                    {tab === "Recently played" && (
                      <small>
                        {new Date(
                          prep.recent.find((e) => e.trackId === t.id)!.at,
                        ).toLocaleString()}{" "}
                        · Deck{" "}
                        {prep.recent.find((e) => e.trackId === t.id)!.deckId}
                      </small>
                    )}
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
                : playlist?.rules
                  ? "No tracks match these rules."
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
