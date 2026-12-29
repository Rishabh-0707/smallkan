import { useState, useEffect } from "react";
import type { PadRecordMode } from "../../../../packages/audio-engine/engine";
import { PatternArrangement } from "./PatternArrangement";
import { PadSampleEditor } from "./PadSampleEditor";
import { LiveClips } from "./LiveClips";
import {
  Drum,
  Grid3X3,
  Play,
  Pause,
  Save,
  FolderOpen,
  Dices,
  Volume2,
} from "lucide-react";
import {
  genres,
  padKeys,
  voices,
  patternSteps,
  stepCounts,
} from "../../../../packages/beat-engine/pattern";
import {
  audio,
  cancelNamedPatternSwitch,
  command,
  downloadPatternMidi,
  editPatternLibrary,
  loadNamedPattern,
  loadPatternMidi,
  note,
  notify,
  patternNameLimit,
  preset,
  queueNamedPattern,
  readPatternLibrary,
  refresh,
  restorePattern,
  save,
  useStudio,
} from "../studio";
export function BeatLab() {
  useStudio((s) => s.rev);
  const active = useStudio((s) => s.activePad),
    p = audio.pattern,
    [voice, setVoice] = useState(0),
    [step, setStep] = useState(-1),
    [countIn, setCountIn] = useState(0),
    [recordMode, setRecordMode] = useState<PadRecordMode>("overdub"),
    [bar, setBar] = useState(0),
    [editStep, setEditStep] = useState(0);
  const length = patternSteps(p),
    visibleBar = Math.min(bar, length / 16 - 1);
  const [library, setLibrary] = useState(readPatternLibrary);
  const [patternName, setPatternName] = useState("");
  const [selectedPattern, selectPattern] = useState("");
  const [importingMidi, setImportingMidi] = useState(false);
  const [queuedPattern, setQueuedPattern] = useState(audio.queuedPatternName);
  const [dropPending, setDropPending] = useState(audio.performanceDropPending);
  const [arrangementPosition, setArrangementPosition] = useState(audio.arrangementPosition);
  const [arrangementName, setArrangementName] = useState(audio.arrangementName);
  const [queuedArrangement, setQueuedArrangement] = useState(audio.queuedArrangementName);
  const selected = library.get(selectedPattern);
  useEffect(() => {
    const t = setInterval(() => {
      setStep(audio.step);
      setCountIn(audio.padCountInRemaining);
      setQueuedPattern(audio.queuedPatternName);
      setDropPending(audio.performanceDropPending);
      setArrangementPosition(audio.arrangementPosition);
      setArrangementName(audio.arrangementName);
      setQueuedArrangement(audio.queuedArrangementName);
    }, 40);
    return () => clearInterval(t);
  }, []);
  async function queueDrop(build: boolean) {
    try {
      await audio.queuePerformanceDrop(build);
      setDropPending(audio.performanceDropPending);
    } catch (error) {
      notify(error instanceof Error ? error.message : String(error));
    }
  }
  return (
    <>
      <div className="beat-grid">
        <section className="panel">
          <div className="section-head">
            <h2>
              <Grid3X3 />
              Performance pads
            </h2>
            <span className="eyebrow">16 voices</span>
          </div>
          <div className="pads">
            {voices.map((name, i) => (
              <button
                key={name}
                className={
                  (voice === i ? "chosen " : "") + (active === i ? "hit" : "")
                }
                onPointerDown={() => {
                  setVoice(i);
                  void command({ type: "pad", value: i });
                }}
                onClick={(e) => {
                  if (e.detail === 0) {
                    setVoice(i);
                    void command({ type: "pad", value: i });
                  }
                }}
              >
                <kbd>{padKeys[i].toUpperCase()}</kbd>
                <b>{name}</b>
              </button>
            ))}
          </div>
          <section className="form-body" aria-label="Live drops">
            <div className="row">
              <button onClick={() => void queueDrop(true)}>Build then drop</button>
              <button onClick={() => void queueDrop(false)}>Drop next bar</button>
              {dropPending && (
                <button
                  onClick={() => {
                    audio.cancelPerformanceDrop();
                    setDropPending(false);
                  }}
                >
                  Cancel drop
                </button>
              )}
            </div>
            {dropPending && <small role="status">Drop queued</small>}
          </section>
          <PadSampleEditor voice={voice} selectVoice={setVoice} />
          <LiveClips />
        </section>
        <section className="panel pattern-controls">
          <div className="section-head">
            <h2>
              <Drum />
              Pattern controls
            </h2>
          </div>
          <div className="form-body">
            <label>
              Rhythm preset
              <select aria-label="Rhythm preset" value={p.genre} onChange={(e) => preset(e.target.value)}>
                {genres.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <button
              onClick={() =>
                preset(p.genre, crypto.getRandomValues(new Uint32Array(1))[0])
              }
            >
              <Dices />
              Generate variation
            </button>
            <div className="row">
              <button
                onClick={() => {
                  save("pattern", audio.pattern);
                  notify("Pattern saved on this device");
                }}
              >
                <Save />
                Save
              </button>
              <button onClick={restorePattern}>
                <FolderOpen />
                Load
              </button>
            </div>
            <label>
              Import MIDI drum pattern
              <input
                type="file"
                accept=".mid,.midi,audio/midi,audio/x-midi"
                disabled={audio.sequence || importingMidi}
                onChange={async (event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (!file) return;
                  setImportingMidi(true);
                  try {
                    await loadPatternMidi(file);
                  } finally {
                    setImportingMidi(false);
                  }
                }}
              />
            </label>
            <button onClick={downloadPatternMidi}>Export current pattern as MIDI</button>
            <form
              className="form-body pattern-library-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!editPatternLibrary("add", patternName)) return;
                setLibrary(readPatternLibrary());
                selectPattern(patternName.trim().toLowerCase());
                setPatternName("");
              }}
            >
              <label>
                Pattern name
                <input
                  maxLength={patternNameLimit}
                  value={patternName}
                  onChange={(e) => setPatternName(e.target.value)}
                />
              </label>
              <button disabled={!patternName.trim()}>
                Save as named pattern
              </button>
            </form>
            <label>
              Named patterns
              <select
                aria-label="Named patterns"
                value={selected ? selectedPattern : ""}
                onFocus={() => setLibrary(readPatternLibrary())}
                onChange={(e) => selectPattern(e.target.value)}
              >
                <option value="">Choose a pattern</option>
                {[...library].map(([key, entry]) => (
                  <option key={key} value={key}>
                    {entry.name}
                  </option>
                ))}
              </select>
            </label>
            <div
              className="row pattern-library-actions"
              role="group"
              aria-label="Named pattern actions"
            >
              <button
                disabled={!selected}
                onClick={() => loadNamedPattern(selectedPattern)}
              >
                Load selected
              </button>
              <button
                disabled={!selected || !audio.sequence || arrangementPosition !== null}
                onClick={() => queueNamedPattern(selectedPattern)}
              >
                Queue for next bar
              </button>
              <button
                disabled={!selected}
                onClick={() =>
                  selected && editPatternLibrary("update", selected.name)
                }
              >
                Update selected
              </button>
              <button
                disabled={!selected}
                onClick={() => {
                  if (selected && editPatternLibrary("delete", selected.name)) {
                    setLibrary(readPatternLibrary());
                    selectPattern("");
                  }
                }}
              >
                Delete selected
              </button>
            </div>
            {queuedPattern && (
              <div className="row pattern-library-actions">
                <output aria-label="Queued pattern">{queuedPattern}</output>
                <button onClick={cancelNamedPatternSwitch}>Cancel switch</button>
              </div>
            )}
            <label>
              Pattern length
              <select
                aria-label="Pattern length"
                value={length}
                onChange={(e) =>
                  command({ type: "patternLength", value: +e.target.value })
                }
              >
                {stepCounts.map((n) => (
                  <option key={n} value={n}>
                    {n} steps · {n / 16} {n === 16 ? "bar" : "bars"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Swing delay {Math.round((p.swing ?? 0) * 100)}%
              <input
                aria-label="Swing delay"
                type="range"
                min="0"
                max=".5"
                step=".01"
                value={p.swing ?? 0}
                onChange={(e) =>
                  command({ type: "swing", value: +e.target.value })
                }
              />
            </label>
            <small>
              Swing delays alternate sixteenth notes. 0% gives straight timing.
              Shortening a loop keeps later bars for reuse.
            </small>
            <button
              aria-pressed={audio.metronome}
              onClick={() => command({ type: "metronome" })}
            >
              {audio.metronome ? "Stop metronome" : "Start metronome"}
            </button>
            <small>
              The metronome uses master BPM and is included in master
              recordings.
            </small>
            <label>
              Master BPM
              <input
                type="number"
                min="40"
                max="240"
                value={Number(audio.tempo.toFixed(1))}
                onChange={(e) =>
                  command({ type: "bpm", value: +e.target.value })
                }
              />
            </label>
            <small>
              Sixteen steps make one bar. The sequencer can play alongside
              either deck.
            </small>
          </div>
        </section>
      </div>
      <PatternArrangement library={library} position={arrangementPosition} activeName={arrangementName} queuedName={queuedArrangement} />
      <section className="panel sequencer">
        <div className="section-head">
          <h2>
            <Drum />
            Step sequencer
          </h2>
          <button
            className="primary"
            onClick={() => command({ type: "sequence" })}
          >
            {audio.sequence ? <Pause /> : <Play />}
            {audio.sequence ? "Stop pattern" : "Play pattern"}
          </button>
        </div>
        <div className="library-tools">
          <div className="tabs">
            {Array.from({ length: length / 16 }, (_, i) => (
              <button
                aria-label={"Edit bar " + (i + 1)}
                aria-pressed={visibleBar === i}
                key={i}
                className={visibleBar === i ? "selected" : ""}
                onClick={() => setBar(i)}
              >
                Bar {i + 1}
                {step >= i * 16 && step < (i + 1) * 16 ? " · Playing" : ""}
              </button>
            ))}
          </div>
        </div>
        <div className="seq-scroll">
          <div className="step-row">
            <span />
            {Array.from({ length: 16 }, (_, i) => (
              <small key={i}>{visibleBar * 16 + i + 1}</small>
            ))}
          </div>
          {voices.map((name, v) => (
            <div className="step-row" key={name}>
              <button
                className={"voice " + (voice === v ? "selected" : "")}
                onClick={() => setVoice(v)}
              >
                {name}
              </button>
              {p.rows[v]
                .slice(visibleBar * 16, visibleBar * 16 + 16)
                .map((on, s) => (
                  <button
                    key={s}
                    aria-label={name + " step " + (visibleBar * 16 + s + 1)}
                    aria-pressed={on}
                    className={
                      "step " +
                      (on ? "on " : "") +
                      (visibleBar * 16 + s === step ? "current" : "")
                    }
                    onClick={() => {
                      setVoice(v);
                      setEditStep(visibleBar * 16 + s);
                      p.rows[v][visibleBar * 16 + s] = !on;
                      audio.setPattern(p);
                      note("pattern");
                      refresh();
                    }}
                  />
                ))}
            </div>
          ))}
        </div>
        <div className="collection-tools">
          <label>
            Step properties · {voices[voice]}
            <select
              aria-label="Edit step properties"
              value={editStep}
              onChange={(e) => setEditStep(Number(e.target.value))}
            >
              {Array.from({ length: 64 }, (_, i) => (
                <option key={i} value={i}>
                  Step {i + 1}
                  {i >= length ? " (inactive bar)" : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            Velocity
            <input
              aria-label="Step velocity"
              type="range"
              min="0"
              max="1"
              step=".01"
              value={p.velocities?.[voice][editStep] ?? 1}
              onChange={(e) => {
                const matrix =
                  p.velocities ?? p.rows.map((r) => r.map(() => 1));
                matrix[voice][editStep] = Number(e.target.value);
                audio.setPattern({ ...p, velocities: matrix });
                refresh();
              }}
            />
            <output>
              {Math.round((p.velocities?.[voice][editStep] ?? 1) * 100)}%
            </output>
          </label>
          <label>
            Probability
            <input
              aria-label="Step probability"
              type="range"
              min="0"
              max="1"
              step=".01"
              value={p.probabilities?.[voice][editStep] ?? 1}
              onChange={(e) => {
                const matrix =
                  p.probabilities ?? p.rows.map((r) => r.map(() => 1));
                matrix[voice][editStep] = Number(e.target.value);
                audio.setPattern({ ...p, probabilities: matrix });
                refresh();
              }}
            />
            <output>
              {Math.round((p.probabilities?.[voice][editStep] ?? 1) * 100)}%
            </output>
          </label>
          <button
            onClick={() => {
              audio.setPattern({
                ...p,
                chanceSeed: ((p.chanceSeed ?? 0) + 1) >>> 0,
              });
              refresh();
            }}
          >
            New chance sequence
          </button>
          <small>
            Velocity scales each hit's level. Probability chooses whether an
            enabled hit plays; 0% is silent, 100% always plays. Live edits keep
            the same chance for an already planned musical step.
          </small>
        </div>
        <div className="collection-tools">
          <label>
            Pad recording mode
            <select
              value={
                audio.padRecording ? audio.activePadRecordMode : recordMode
              }
              disabled={audio.padRecording}
              onChange={(e) => setRecordMode(e.target.value as PadRecordMode)}
            >
              <option value="overdub">Overdub</option>
              <option value="erase">Erase</option>
              <option value="replace">Replace</option>
            </select>
          </label>
          <button
            disabled={!audio.sequence}
            aria-pressed={audio.padRecording}
            onClick={() =>
              void command({ type: "padRecord", mode: recordMode })
            }
          >
            {audio.padRecording
              ? countIn > 0
                ? "Cancel count-in"
                : "Stop pad recording"
              : "Record pads"}
          </button>
          <button
            disabled={!audio.sequence || audio.padRecording}
            onClick={() =>
              void command({
                type: "padRecord",
                countIn: true,
                mode: recordMode,
              })
            }
          >
            Record with count-in
          </button>
          {audio.padRecording && countIn > 0 && (
            <output aria-label="Recording count-in">{countIn} beats</output>
          )}
          <button
            disabled={!audio.canUndoPadRecording}
            onClick={() => void command({ type: "undoPadRecording" })}
          >
            Undo recorded hit
          </button>
          <small>
            Pads edit the nearest swung sixteenth. Erase removes that note
            silently. With Replace, the first tap of each pad clears that
            instrument in the active loop, then records the hit. Save keeps the
            edits. On MIDI pads with aftertouch, stronger pressure while held
            raises the recorded velocity.
          </small>
          <label>
            {voices[voice]} timing offset
            <input
              aria-label="Instrument microtiming"
              type="range"
              min="-50"
              max="50"
              step="1"
              value={Math.round((p.microtiming?.[voice] ?? 0) * 1000)}
              onChange={(e) => {
                const microtiming = [...(p.microtiming ?? Array(16).fill(0))];
                microtiming[voice] = Number(e.target.value) / 1000;
                audio.setPattern({ ...p, microtiming });
                refresh();
              }}
            />
            <output>
              {Math.round((p.microtiming?.[voice] ?? 0) * 1000)} ms
            </output>
          </label>
          <small>
            Negative offsets play sequenced hits early. Live pads and the
            metronome stay on their own timing.
          </small>
        </div>
        <div className="channel-volume">
          <b>{voices[voice]}</b>
          <Volume2 size={15} />
          <input
            aria-label="Instrument volume"
            type="range"
            min="0"
            max="1"
            step=".01"
            value={p.volumes[voice]}
            onChange={(e) => {
              p.volumes[voice] = +e.target.value;
              audio.setPattern(p);
              refresh();
            }}
          />
          <button
            className={p.muted[voice] ? "selected" : ""}
            onClick={() => {
              p.muted[voice] = !p.muted[voice];
              audio.setPattern(p);
              refresh();
            }}
          >
            Mute
          </button>
          <button
            className={p.solo === voice ? "selected" : ""}
            onClick={() => {
              p.solo = p.solo === voice ? null : voice;
              audio.setPattern(p);
              refresh();
            }}
          >
            Solo
          </button>
        </div>
      </section>
    </>
  );
}
