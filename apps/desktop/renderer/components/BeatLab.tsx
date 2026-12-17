import { useState, useEffect } from "react";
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
  command,
  note,
  notify,
  preset,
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
    [bar, setBar] = useState(0);
  const length = patternSteps(p),
    visibleBar = Math.min(bar, length / 16 - 1);
  useEffect(() => {
    const t = setInterval(() => setStep(audio.step), 40);
    return () => clearInterval(t);
  }, []);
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
              <select value={p.genre} onChange={(e) => preset(e.target.value)}>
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
