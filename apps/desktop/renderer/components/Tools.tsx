import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronRight,
  Headphones,
  X,
  Waves,
} from "lucide-react";
import {
  audio,
  command,
  correct,
  retryTrack,
  cancelTrackAnalysis,
  lessons,
  message,
  notify,
  patch,
  save,
  setAssist,
  state,
  useStudio,
  type Dialog,
} from "../studio";
import { padKeys } from "../../../../packages/beat-engine/pattern";
import { Plan } from "./Library";
import { BlendReview } from "./BlendReview";
export const defaults: Record<string, string> = {
  playA: "z",
  playB: "x",
  syncA: "a",
  syncB: "s",
  cueA: "q",
  cueB: "w",
  loopA: "1",
  loopB: "2",
  crossLeft: "ArrowLeft",
  crossRight: "ArrowRight",
};
export function mappings(): Record<string, string> {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem("smallkan.keys") ?? "{}"),
    };
  } catch {
    return defaults;
  }
}
export function useKeyboard() {
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.isComposing ||
        state().dialog ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable ||
            e.target.closest("input,textarea,select,[role=textbox]")))
      )
        return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === "?") {
        patch({ dialog: "shortcuts" });
        return;
      }
      if (state().view === "Beat Lab") {
        const i = padKeys.indexOf(key);
        if (i >= 0 && key.length === 1) {
          e.preventDefault();
          void command({ type: "pad", value: i });
        }
        return;
      }
      const action = Object.entries(mappings()).find(
        (pair) => pair[1] === key,
      )?.[0];
      if (!action) return;
      e.preventDefault();
      const id = action.endsWith("A") ? "A" : "B";
      if (action.startsWith("play")) void command({ type: "play", id });
      else if (action.startsWith("cue")) void command({ type: "cue", id });
      else if (action.startsWith("sync")) void command({ type: "sync", id });
      else if (action.startsWith("loop"))
        void command({
          type: "loop",
          id,
          value: audio.channels[id].loop ? 0 : 4,
        });
      else
        void command({
          type: "cross",
          value: audio.cross + (action === "crossLeft" ? -0.05 : 0.05),
        });
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}
function Shortcuts() {
  const [map, setMap] = useState(mappings),
    [editing, setEditing] = useState(""),
    [error, setError] = useState("");
  return (
    <>
      <p>
        Choose a key to change its assignment. Mixing shortcuts pause while you
        type.
      </p>
      <div className="keymap">
        {Object.entries(map).map(([action, key]) => (
          <div key={action}>
            <span>{action.replace(/([A-Z])/g, " $1")}</span>
            <button
              onClick={() => {
                setEditing(action);
                setError("");
              }}
              onKeyDown={(e) => {
                if (action !== editing || e.key === "Tab") return;
                if (e.key === "Escape") {
                  setEditing("");
                  return;
                }
                e.preventDefault();
                const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
                if (
                  !/^[a-z0-9]$|^Arrow(Left|Right|Up|Down)$/.test(k) ||
                  Object.entries(map).some(([a, v]) => a !== action && v === k)
                ) {
                  setError("Choose an unused letter, digit, or arrow key.");
                  return;
                }
                const next = { ...map, [action]: k };
                save("keys", next);
                setMap(next);
                setEditing("");
                setError("");
              }}
            >
              {editing === action ? "Press a key" : key}
            </button>
          </div>
        ))}
      </div>
      <p>
        {error ||
          "In Beat Lab the 1–4, Q–R, A–F and Z–V rows trigger the 16 pads."}
      </p>
    </>
  );
}
function Settings() {
  const s = useStudio();
  return (
    <>
      <label>
        Assistance mode
        <select
          value={s.assist}
          onChange={(e) => setAssist(e.target.value as typeof s.assist)}
        >
          {["Manual", "Learning", "Assisted", "Semi-automatic"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <small>
        Learning includes lesson guidance. Assisted provides track suggestions.
        Approve a plan to run a timed blend.
      </small>
      <label>
        Master volume{" "}
        <input
          type="range"
          min="0"
          max="1"
          step=".01"
          value={s.master}
          onChange={(e) => command({ type: "master", value: +e.target.value })}
        />
        {Math.round(s.master * 100)}%
      </label>
      <label>
        Master BPM
        <input
          type="number"
          min="40"
          max="240"
          step=".1"
          defaultValue={audio.tempo}
          onBlur={(e) => command({ type: "bpm", value: +e.target.value })}
        />
      </label>
      <div className="device">
        <Headphones />
        <div>
          <b>System output</b>
          <small>
            {audio.ctx.sampleRate / 1000} kHz · Web Audio · {audio.ctx.state}
          </small>
        </div>
      </div>
      <p>Choose speakers or headphones in your system sound settings.</p>
      <AudioDiagnosticsPanel />
    </>
  );
}
function Edit() {
  const t = state().edit!;
  const job = useStudio((s) => s.tracks.find((row) => row.id === t.id)?.job);
  const busy =
    !!job && ["PENDING", "RUNNING", "RETRY_WAIT"].includes(job.state);
  const [bpm, setBpm] = useState(t.bpm?.toString() ?? ""),
    [key, setKey] = useState(t.key ?? ""),
    [err, setErr] = useState(""),
    [firstBeat, setFirstBeat] = useState(t.firstBeat?.toString() ?? ""),
    [changes, setChanges] = useState(t.tempoChanges ?? []);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await correct(
            t,
            +bpm,
            key || null,
            firstBeat === "" ? null : +firstBeat,
            changes,
          );
          patch({ dialog: null });
          notify("Track metadata saved");
        } catch (e) {
          setErr(message(e));
        }
      }}
    >
      <b>{t.title}</b>
      <p>
        {t.source === "practice"
          ? "Original score metadata"
          : t.status + " · " + (t.analysisVersion ?? "manual mixing available")}
      </p>
      {t.analyzedSeconds !== undefined && (
        <small>
          Tempo changes are estimates from the first{" "}
          {t.analyzedSeconds.toFixed(1)} seconds. Listen and correct the map
          before following it.
        </small>
      )}
      <label>
        BPM
        <input
          type="number"
          min="30"
          max="300"
          step=".1"
          required
          value={bpm}
          onChange={(e) => setBpm(e.target.value)}
        />
      </label>
      <label>
        Musical key
        <select value={key} onChange={(e) => setKey(e.target.value)}>
          <option value="">Unknown</option>
          {"C C# D Eb E F F# G Ab A Bb B".split(" ").flatMap((n) =>
            ["major", "minor"].map((m) => (
              <option key={n + m}>
                {n} {m}
              </option>
            )),
          )}
        </select>
      </label>
      <label>
        First downbeat in seconds
        <input
          aria-label="First downbeat in seconds"
          type="number"
          min="0"
          max={t.duration - 0.001}
          step=".001"
          value={firstBeat}
          onChange={(e) => setFirstBeat(e.target.value)}
        />
      </label>
      <small>
        Place bar one on a strong beat. Bars repeat every four beats from this
        point.
      </small>
      <button
        type="button"
        disabled={
          !Object.values(audio.channels).some((c) => c.track?.id === t.id)
        }
        onClick={() => {
          const ch = Object.values(audio.channels).find(
            (c) => c.track?.id === t.id,
          );
          if (ch) setFirstBeat(ch.at.toFixed(3));
        }}
      >
        Use deck playhead as downbeat
      </button>
      <fieldset>
        <legend>Tempo changes</legend>
        <small>
          Set the source time and BPM where tempo changes. Beat and bar phase
          stay continuous.
        </small>
        {changes.map((point, i) => (
          <div className="row tempo-change" key={i}>
            <input
              aria-label={"Change " + (i + 1) + " time"}
              type="number"
              min="0"
              max={t.duration}
              step=".001"
              value={point.time}
              onChange={(e) =>
                setChanges(
                  changes.map((p, j) =>
                    j === i ? { ...p, time: +e.target.value } : p,
                  ),
                )
              }
            />
            <input
              aria-label={"Change " + (i + 1) + " BPM"}
              type="number"
              min="30"
              max="300"
              step=".1"
              value={point.bpm}
              onChange={(e) =>
                setChanges(
                  changes.map((p, j) =>
                    j === i ? { ...p, bpm: +e.target.value } : p,
                  ),
                )
              }
            />
            <button
              type="button"
              title={"Remove change " + (i + 1)}
              onClick={() => setChanges(changes.filter((_, j) => j !== i))}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={changes.length >= 64}
          onClick={() => {
            const ch = Object.values(audio.channels).find(
              (c) => c.track?.id === t.id,
            );
            setChanges([
              ...changes,
              {
                time:
                  ch?.at ??
                  Math.min(
                    t.duration - 0.01,
                    (changes.at(-1)?.time ?? (+firstBeat || 0)) + 4,
                  ),
                bpm: +bpm || 120,
              },
            ]);
          }}
        >
          Add tempo change
        </button>
      </fieldset>
      {t.source === "local" && (
        <>
          <p>
            {job?.state ?? "Analysis available"} · {job?.error ?? ""}
            {job?.nextRetryAt ? " · Retrying automatically" : ""}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void retryTrack(t)}
          >
            Retry analysis
          </button>
          {busy && (
            <button type="button" onClick={() => void cancelTrackAnalysis(t)}>
              Cancel analysis
            </button>
          )}
          <small>
            Worker failures retry twice after 1 and 2 seconds. Cancel stops
            queued work, retry waits and active analysis.
          </small>
        </>
      )}
      <p>{err}</p>
      <button className="primary">Save correction</button>
    </form>
  );
}
export function Modal() {
  const d = useStudio((s) => s.dialog),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (d && !ref.current?.open) ref.current?.showModal();
    if (!d && ref.current?.open) ref.current.close();
  }, [d]);
  const titles: Record<Exclude<Dialog, null>, string> = {
    settings: "Studio settings",
    shortcuts: "Keyboard shortcuts",
    plan: "Transition plan",
    blend: "Review blend",
    catalog: "Product roadmap",
    edit: "Track metadata",
  };
  return (
    <dialog
      ref={ref}
      onCancel={() => patch({ dialog: null })}
      onClick={(e) => {
        if (e.target === ref.current) patch({ dialog: null });
      }}
    >
      <div className="section-head">
        <h2>{d ? titles[d] : ""}</h2>
        <button
          className="icon plain"
          title="Close dialog"
          onClick={() => patch({ dialog: null })}
        >
          <X size={18} />
        </button>
      </div>
      <div className="modal-body">
        {d === "settings" ? (
          <Settings />
        ) : d === "shortcuts" ? (
          <Shortcuts />
        ) : d === "plan" ? (
          <Plan />
        ) : d === "blend" ? (
          <BlendReview />
        ) : d === "edit" ? (
          <Edit />
        ) : d === "catalog" ? (
          <>
            <p>
              The local mixer, practice library, Beat Lab and guided lessons are
              available in this draft.
            </p>
            {[
              [
                "Music intelligence",
                "Improved grids, phrase analysis and transition previews",
              ],
              [
                "Creative production",
                "Stem separation, vocal chopping and arrangement",
              ],
              [
                "Professional audio",
                "Native engine, key lock, cue routing and four decks",
              ],
              ["Controllers", "MIDI Learn, tablet pairing and custom macros"],
              [
                "Cloud and personalization",
                "Optional backups, accounts and consent-based models",
              ],
              [
                "Performance ecosystem",
                "Visuals, multitrack recording, lighting and collaboration",
              ],
            ].map(([title, desc]) => (
              <div className="roadmap-row" key={title}>
                <b>{title}</b>
                <span>Planned</span>
                <small>{desc}</small>
              </div>
            ))}
            <small>
              Full implementation status is in docs/FEATURE_MATRIX.md.
            </small>
          </>
        ) : null}
      </div>
    </dialog>
  );
}
export function Academy() {
  const s = useStudio();
  return (
    <section className="panel academy">
      <div className="section-head">
        <h2>
          <BookOpen />
          Your first guided mix
        </h2>
        <span>{s.lesson} / 11 complete</span>
      </div>
      {lessons.map(([title, body], i) => (
        <div
          key={title}
          className={"lesson " + (i === s.lesson ? "current" : "")}
        >
          <span className="lesson-num">
            {i < s.lesson ? (
              <Check size={16} />
            ) : (
              String(i + 1).padStart(2, "0")
            )}
          </span>
          <div>
            <b>{title}</b>
            <p>{body}</p>
          </div>
          {i === s.lesson && (
            <button
              className="primary"
              onClick={() =>
                patch({
                  learning: true,
                  view: [0, 8, 9].includes(i)
                    ? "Beat Lab"
                    : i === 1
                      ? "Mix Studio"
                      : "Mix Studio",
                  dialog: i === 1 ? "settings" : null,
                })
              }
            >
              Practice <ChevronRight size={13} />
            </button>
          )}
        </div>
      ))}
      {s.lesson === lessons.length && (
        <button
          onClick={() => {
            patch({ lesson: 0, learning: true });
            save("lesson", 0);
          }}
        >
          Practice again
        </button>
      )}
    </section>
  );
}
export function FX() {
  useStudio((s) => s.rev);
  return (
    <div className="decks">
      {(["A", "B"] as const).map((id) => (
        <section className={"panel deck-" + id} key={id}>
          <div className="section-head">
            <h2>
              <Waves />
              Deck {id} effects
            </h2>
            <span className="mini-letter">{id}</span>
          </div>
          <div className="form-body">
            <b>{audio.channels[id].track?.title}</b>
            {(["echo", "reverb", "filter"] as const).map((p) => (
              <label key={p}>
                {p}
                <input
                  aria-label={"Deck " + id + " " + p + " send"}
                  type="range"
                  min={p === "filter" ? -1 : 0}
                  max="1"
                  step=".01"
                  value={audio.channels[id].settings[p]}
                  onChange={(e) =>
                    command({
                      type: "control",
                      id,
                      control: p,
                      value: +e.target.value,
                    })
                  }
                />
              </label>
            ))}
            <button
              onClick={() => {
                for (const p of ["echo", "reverb", "filter"] as const)
                  void command({ type: "control", id, control: p, value: 0 });
              }}
            >
              Reset effects
            </button>
          </div>
        </section>
      ))}
    </div>
  );
}

function AudioDiagnosticsPanel() {
  const [data, setData] = useState(() => audio.diagnostics.snapshot());
  const [resuming, setResuming] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setData(audio.diagnostics.snapshot()), 500);
    return () => clearInterval(timer);
  }, []);
  return (
    <section aria-label="Audio interruption diagnostics">
      <h3>Audio interruption diagnostics</h3>
      <p>
        Context {audio.ctx.state} · {audio.ctx.sampleRate} Hz
      </p>
      <button
        disabled={resuming}
        onClick={async () => {
          setResuming(true);
          try {
            await audio.resumeAudio(true);
            notify("Audio clock is advancing");
          } catch (error) {
            notify(message(error));
          } finally {
            setResuming(false);
          }
        }}
      >
        {resuming ? "Checking audio…" : "Resume audio"}
      </button>
      <p>
        Playback checks for a frozen clock and attempts one automatic recovery.
        Resume audio lets you retry while keeping the decks and diagnostic history.
      </p>
      <details>
        <summary>Recent clock samples ({data.samples.length}/120)</summary>
        <pre style={{ maxHeight: 180, overflow: "auto" }}>
          {data.samples
            .slice(-20)
            .map(
              (s) =>
                `${s.state} demand=${s.demand} wall=${s.wallDelta?.toFixed(1) ?? "—"}ms audio=${s.audioDelta?.toFixed(1) ?? "—"}ms`,
            )
            .join("\n")}
        </pre>
      </details>
      <p>
        Context interruptions {data.contextInterruptions} · Clock stalls{" "}
        {data.clockStalls} · Late sequencer steps {data.lateSteps} · Follower
        deadlines {data.followDeadlines}
      </p>
      <p>
        {(["A", "B"] as const).map((id) => {
          const metrics = audio.channels[id].keyLockMetrics;
          return (
            <span key={id}>
              Deck {id} key-lock short blocks {metrics?.shortBlocks ?? "—"}{" "}
            </span>
          );
        })}
      </p>
      <small>
        Processor short blocks include startup and parameter-change buffering.
        They describe DSP buffer supply. Device underruns require native audio
        diagnostics.
      </small>
      <small>
        Largest missed step deadline {data.maxLatenessMs.toFixed(1)} ms. Context
        and timing observations can identify potential interruptions. Device
        underrun counters require native audio integration.
      </small>
      <ul>
        {data.events.slice(-5).map((event, i) => (
          <li key={i}>
            {(event.at / 1000).toFixed(1)}s · {event.detail}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          audio.diagnostics.reset();
          setData(audio.diagnostics.snapshot());
        }}
      >
        Reset diagnostics
      </button>
    </section>
  );
}
