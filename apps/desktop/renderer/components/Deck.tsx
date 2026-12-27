import {
  beatAt,
  timeAtBeat,
  tempoAt,
} from "../../../../packages/audio-engine/grid";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ChevronDown,
  Play,
  Pause,
  RefreshCw,
  Repeat2,
  Minus,
  Plus,
  Disc3,
  SlidersHorizontal,
  Volume2,
} from "lucide-react";
import { audio, command, loadDeck, patch, state, useStudio } from "../studio";
import {
  timeLabel,
  type DeckID,
} from "../../../../packages/music-library/types";
import {
  bounds,
  type ChannelControl,
} from "../../../../packages/audio-engine/engine";
export function Art({ src, size = 44 }: { src?: string; size?: number }) {
  return src ? (
    <img className="art" width={size} height={size} src={src} alt="" />
  ) : (
    <span className="art noart" style={{ width: size, height: size }}>
      <Disc3 size={size * 0.52} />
    </span>
  );
}
function Wave({ id }: { id: DeckID }) {
  const ref = useRef<HTMLCanvasElement>(null),
    from = useRef(0),
    span = useRef(1),
    time = useRef<HTMLSpanElement>(null),
    overview = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let frame = 0,
      last = -1,
      prevWidth = 0,
      prevRev = -1,
      prevDuration = 0;
    function draw() {
      frame = requestAnimationFrame(draw);
      const canvas = ref.current,
        ctx = canvas?.getContext("2d"),
        ch = audio.channels[id];
      if (!canvas || !ctx || !ch.buffer) return;
      const width = Math.round(canvas.clientWidth),
        height = canvas.clientHeight,
        dpr = window.devicePixelRatio || 1,
        at = ch.at;
      if (
        at === last &&
        width === prevWidth &&
        prevRev === state().rev &&
        prevDuration === ch.buffer.duration
      )
        return;
      last = at;
      prevWidth = width;
      prevRev = state().rev;
      prevDuration = ch.buffer.duration;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      const dur = ch.buffer.duration,
        seconds = Math.min(dur, (16 * 60) / (ch.track?.bpm ?? 120));
      span.current = seconds;
      const start = Math.max(0, Math.min(dur - seconds, at - seconds * 0.3));
      from.current = start;
      const blue = id === "A",
        accent = blue ? "#6eaeff" : "#55dfb6",
        mid = blue ? "#367dcc" : "#24a683";
      ctx.fillStyle = blue ? "#101a25" : "#0e211c";
      ctx.fillRect(0, 0, width, height);
      const axis = height - 18,
        center = axis * 0.52;
      const grid = ch.track ?? { bpm: null, firstBeat: null };
      const markerTime = (beat: number) =>
        grid.bpm ? timeAtBeat(grid, beat) : beat;
      ctx.font = "8px ui-monospace, monospace";
      ctx.textAlign = "left";
      for (
        let b = Math.floor(grid.bpm ? beatAt(grid, start) : start);
        markerTime(b) <= start + seconds;
        b++
      ) {
        const x = ((markerTime(b) - start) * width) / seconds;
        ctx.strokeStyle = b % 4 === 0 ? "#ffffff2a" : "#ffffff10";
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, axis);
        ctx.stroke();
        if (b % 4 === 0) {
          ctx.fillStyle = "#8c9c9f";
          ctx.fillText(
            timeLabel(Math.max(0, markerTime(b))),
            x + 5,
            height - 5,
          );
        }
      }
      const pcm = ch.buffer.getChannelData(0),
        sr = ch.buffer.sampleRate;
      for (let x = 0; x < width; x++) {
        const a = Math.floor((start + (x * seconds) / width) * sr),
          end = Math.min(
            pcm.length,
            Math.floor((start + ((x + 1) * seconds) / width) * sr),
          );
        let hi = 0,
          lo = 0,
          sq = 0,
          n = 0;
        for (let k = a; k < end; k += Math.max(1, Math.floor((end - a) / 30))) {
          const v = pcm[k];
          hi = Math.max(hi, v);
          lo = Math.min(lo, v);
          sq += v * v;
          n++;
        }
        const scale = axis * 0.8,
          rms = Math.sqrt(sq / Math.max(1, n));
        ctx.fillStyle = mid;
        ctx.fillRect(x, center - hi * scale, 1, Math.max(1, (hi - lo) * scale));
        ctx.fillStyle = accent;
        ctx.fillRect(
          x,
          center - rms * scale * 0.84,
          1,
          Math.max(1, rms * scale * 1.64),
        );
      }
      if (ch.loop) {
        ctx.fillStyle = "#c5ff5420";
        ctx.fillRect(
          ((ch.loop.start - start) / seconds) * width,
          0,
          ((ch.loop.end - ch.loop.start) / seconds) * width,
          axis,
        );
      }
      ctx.fillStyle = "#f7ca72";
      for (const beat of audio.deckPhraseBeats(id)) {
        const x = ((markerTime(beat) - start) * width) / seconds;
        if (x >= 0 && x < width) ctx.fillRect(x, 0, 2, axis);
      }
      const px = Math.max(1, ((at - start) / seconds) * width);
      ctx.fillStyle = "#f1f4eb";
      ctx.fillRect(px, 0, 1, axis);
      ctx.beginPath();
      ctx.moveTo(px - 4, 0);
      ctx.lineTo(px + 4, 0);
      ctx.lineTo(px, 6);
      ctx.fill();
      if (overview.current) overview.current.value = String(at);
      if (time.current)
        time.current.textContent =
          timeLabel(at) + "." + String(Math.floor((at % 1) * 10));
    }
    draw();
    return () => cancelAnimationFrame(frame);
  }, [id]);
  const ch = audio.channels[id];
  const track = ch.track;
  const phrases = track
    ? audio.deckPhraseBeats(id).map((beat) => timeAtBeat(track, beat))
    : [];
  return (
    <>
      <div className="wave">
        <canvas
          ref={ref}
          aria-label={"Deck " + id + " scrolling waveform"}
          onClick={(e) =>
            command({
              type: "seek",
              id,
              value:
                from.current +
                ((e.clientX - e.currentTarget.getBoundingClientRect().left) /
                  e.currentTarget.clientWidth) *
                  span.current,
            })
          }
        />
      </div>
      <div className="overview">
        <canvas
          ref={(node) => {
            if (!node || !ch.wave) return;
            node.width = 900;
            node.height = 22;
            const g = node.getContext("2d")!;
            g.clearRect(0, 0, 900, 22);
            g.fillStyle = id === "A" ? "#456a96" : "#347660";
            ch.wave.peaks.forEach((v, i) =>
              g.fillRect(i * 0.9, 11 - v * 16, 1, Math.max(1, v * 32)),
            );
            g.fillStyle = "#f7ca72";
            for (const seconds of phrases)
              g.fillRect(
                (seconds / (ch.buffer?.duration || 1)) * 900, 0, 2, 22,
              );
          }}
        />
        <input
          ref={overview}
          aria-label={"Seek Deck " + id}
          type="range"
          min={0}
          max={ch.buffer?.duration || 1}
          step=".02"
          defaultValue={0}
          onChange={(e) =>
            command({ type: "seek", id, value: +e.target.value })
          }
        />
      </div>
      <div className="deck-time">
        <span>
          <i /> <span ref={time}>0:00.0</span>
        </span>
        <span>/ {timeLabel(ch.buffer?.duration ?? 0)}</span>
      </div>
      {phrases.length > 0 && (
        <label className="deck-phrases">
          Estimated phrases
          <select
            aria-label={"Seek to estimated phrase Deck " + id}
            value=""
            onChange={(e) => {
              if (e.target.value !== "")
                void command({ type: "seek", id, value: Number(e.target.value) });
            }}
          >
            <option value="" disabled>Choose a marker</option>
            {phrases.map((seconds) => (
              <option key={seconds} value={seconds}>{timeLabel(seconds)}</option>
            ))}
          </select>
        </label>
      )}
    </>
  );
}
export function Knob({
  id,
  param,
  label,
}: {
  id: DeckID;
  param: ChannelControl;
  label: string;
}) {
  const v = audio.channels[id].settings[param],
    [lo, hi] = bounds[param];
  const mid = param === "volume" ? 0 : lo < 0 ? 0 : lo;
  const angle =
    v < mid ? ((v - mid) / (mid - lo)) * 127 : ((v - mid) / (hi - mid)) * 127;
  return (
    <label
      className={"knob-control deck-" + id}
      title={
        label + " · " + v.toFixed(1) + " · use arrow keys or drag horizontally"
      }
    >
      <span
        className="knob"
        style={{ "--turn": angle + "deg" } as CSSProperties}
      >
        <i />
      </span>
      <input
        aria-label={"Deck " + id + " " + label}
        type="range"
        min={lo}
        max={hi}
        step={param === "volume" || param === "filter" ? 0.01 : 1}
        value={v}
        onChange={(e) =>
          command({
            type: "control",
            id,
            control: param,
            value: +e.target.value,
          })
        }
      />
      <small>{label}</small>
    </label>
  );
}
export function Deck({ id }: { id: DeckID }) {
  useStudio((s) => s.rev);
  const level = useStudio((s) => s.level),
    tracks = useStudio((s) => s.tracks);
  const ch = audio.channels[id],
    t = ch.track,
    beats = ch.loopBeats,
    [details, setDetails] = useState(false);
  return (
    <section
      className={"deck panel deck-" + id}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        const track = tracks.find(
          (x) => x.id === e.dataTransfer.getData("smallkan/track"),
        );
        if (track) {
          e.preventDefault();
          void loadDeck(id, track);
        }
      }}
    >
      <div className="deck-head">
        <div className="row">
          <b className="deck-letter">{id}</b>
          <span className="eyebrow">Deck {id}</span>
        </div>
        <div className="row">
          <span className={"deck-state " + (ch.playing ? "active" : "")}>
            <i />
            {ch.playing ? "Playing" : "Standby"}
          </span>
          <button
            className="icon plain"
            title={"Deck " + id + " controls"}
            aria-expanded={details}
            onClick={() => setDetails(!details)}
          >
            <SlidersHorizontal size={14} />
          </button>
        </div>
      </div>
      <div className="deck-track">
        <Art src={t?.art} size={47} />
        <div className="track-name">
          <h3>{t?.title ?? "Loading track…"}</h3>
          <p>{t?.artist ?? "smallkan originals"}</p>
        </div>
        <div className="deck-meta">
          <strong>
            <LiveTempo id={id} /> <small>BPM</small>
          </strong>
          <span>{t?.key ?? "Key unavailable"}</span>
        </div>
      </div>
      <Wave id={id} />
      <div className="transport">
        <div className="row">
          <button
            className={"play-btn " + (ch.playing ? "on" : "")}
            aria-label={(ch.playing ? "Pause" : "Play") + " Deck " + id}
            onClick={() => command({ type: "play", id })}
          >
            {ch.playing ? (
              <Pause size={14} fill="currentColor" />
            ) : (
              <Play size={14} fill="currentColor" />
            )}
          </button>
          <button
            title="Pause and return to the first cue"
            onClick={() => command({ type: "cue", id })}
          >
            Cue
          </button>
          <button
            title="Match tempo to the playing deck or master clock"
            onClick={() => command({ type: "sync", id })}
          >
            <RefreshCw size={12} />
            Sync
          </button>
        </div>
        <div className="row loopgroup">
          <button
            title="Halve loop length"
            aria-label={"Shorten " + id + " loop"}
            onClick={() =>
              command({ type: "loopSize", id, value: Math.max(1, beats / 2) })
            }
          >
            <Minus size={10} />
          </button>
          <button
            className={ch.loop ? "loop-on" : ""}
            aria-label={"Toggle loop Deck " + id}
            disabled={!t?.bpm}
            onClick={() => command({ type: "loopToggle", id })}
          >
            <Repeat2 size={13} />
            {beats}
          </button>
          <button
            title="Double loop length"
            aria-label={"Lengthen " + id + " loop"}
            onClick={() =>
              command({ type: "loopSize", id, value: Math.min(32, beats * 2) })
            }
          >
            <Plus size={10} />
          </button>
        </div>
      </div>
      {(details || level !== "Basic") && (
        <div className="deck-more">
          <label>
            Tempo{" "}
            <input
              aria-label={"Tempo Deck " + id}
              type="range"
              min=".75"
              max="1.25"
              step=".001"
              value={ch.settings.rate}
              onChange={(e) =>
                command({
                  type: "control",
                  id,
                  control: "rate",
                  value: +e.target.value,
                })
              }
            />
            {Math.round(ch.settings.rate * 100)}%
          </label>
          <button
            aria-label={"Follow master Deck " + id}
            aria-pressed={ch.followBpm !== null}
            className={ch.followBpm !== null ? "loop-on" : ""}
            onClick={() => command({ type: "follow", id })}
          >
            Follow master {ch.followBpm !== null ? "on" : "off"}
          </button>
          <button
            aria-label={"Key lock Deck " + id}
            aria-pressed={ch.keyLock}
            className={ch.keyLock ? "loop-on" : ""}
            onClick={() => command({ type: "keyLock", id })}
          >
            Key lock {ch.keyLock ? "on" : "off"}
          </button>
          <small>
            Following adjusts playback rate across tempo changes. Key lock
            preserves pitch with added processing latency. Manual tempo
            adjustment releases following.
          </small>
          <div className="row">
            <span>Hot cues</span>
            {ch.cues.map((cue, i) => (
              <button
                key={i}
                title={
                  cue === null
                    ? "Set cue at playhead"
                    : "Jump to " + timeLabel(cue)
                }
                className={cue !== null ? "loop-on" : ""}
                onClick={() => command({ type: "hot", id, value: i })}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <label>
            Filter{" "}
            <input
              aria-label={"Filter Deck " + id}
              type="range"
              min="-1"
              max="1"
              step=".01"
              value={ch.settings.filter}
              onChange={(e) =>
                command({
                  type: "control",
                  id,
                  control: "filter",
                  value: +e.target.value,
                })
              }
            />
          </label>
          {level === "Advanced" && (
            <button onClick={() => patch({ view: "FX Studio" })}>
              Open effect sends <ChevronDown size={12} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
export function Meter() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let frame = 0;
    const data = new Float32Array(audio.meter.fftSize);
    function draw() {
      frame = requestAnimationFrame(draw);
      const g = ref.current?.getContext("2d");
      if (!g) return;
      audio.meter.getFloatTimeDomainData(data);
      let peak = 0;
      for (const s of data) peak = Math.max(Math.abs(s), peak);
      const db = 20 * Math.log10(Math.max(0.001, peak));
      for (let i = 0; i < 25; i++) {
        g.fillStyle =
          db > i * 2 - 50 ? (i > 21 ? "#ffb454" : "#c5f77a") : "#30372f";
        g.fillRect(i * 5, 0, 3, 8);
      }
    }
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <canvas
      ref={ref}
      width="125"
      height="8"
      aria-label="Measured master peak level"
    />
  );
}
export function Mixer() {
  useStudio((s) => s.rev);
  const [expanded, setExpanded] = useState(false);
  return (
    <section className="panel mixer">
      <div className="section-head">
        <h2>
          <SlidersHorizontal />
          Channel mixer
        </h2>
        <div className="row meter">
          <span>MASTER</span>
          <Meter />
          <button
            className="icon plain"
            title="Channel volume controls"
            onClick={() => setExpanded(!expanded)}
          >
            <Volume2 size={15} />
          </button>
        </div>
      </div>
      <div className="mixer-body">
        {(["A", "B"] as const).map((id) => (
          <div key={id} className={"eq eq-" + id + " deck-" + id}>
            <span className="mini-letter">{id}</span>
            {(["low", "mid", "high"] as const).map((p) => (
              <Knob key={p} id={id} param={p} label={p} />
            ))}
          </div>
        ))}
        <div className="cross">
          <div>
            <span>Crossfader</span>
            <small>
              {audio.cross === 0.5
                ? "CENTER"
                : Math.round(Math.abs(audio.cross - 0.5) * 200) +
                  "% " +
                  (audio.cross < 0.5 ? "A" : "B")}
            </small>
          </div>
          <div className="row">
            <b className="blue">A</b>
            <input
              aria-label="Crossfader"
              type="range"
              min="0"
              max="1"
              step=".01"
              value={audio.cross}
              onChange={(e) =>
                command({ type: "cross", value: +e.target.value })
              }
            />
            <b className="mint">B</b>
          </div>
        </div>
      </div>
      {expanded && (
        <div className="channel-volume">
          {(["A", "B"] as const).map((id) => (
            <label key={id}>
              Deck {id} volume{" "}
              <input
                type="range"
                min="0"
                max="1"
                step=".01"
                value={audio.channels[id].settings.volume}
                onChange={(e) =>
                  command({
                    type: "control",
                    id,
                    control: "volume",
                    value: +e.target.value,
                  })
                }
              />
            </label>
          ))}
        </div>
      )}
    </section>
  );
}

function LiveTempo({ id }: { id: DeckID }) {
  const read = () => {
    const ch = audio.channels[id],
      t = ch.track;
    return t?.bpm
      ? ((tempoAt(t, ch.at) ?? t.bpm) * ch.currentRate).toFixed(1)
      : "—";
  };
  const [value, setValue] = useState(read);
  useEffect(() => {
    const timer = setInterval(() => setValue(read()), 200);
    return () => clearInterval(timer);
  }, [id]);
  return <>{value}</>;
}
