import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  AudioLines,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  Drum,
  GalleryVerticalEnd,
  Headphones,
  Keyboard,
  LibraryBig,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Square,
  Waypoints,
  Waves,
  X,
} from "lucide-react";
import {
  audio,
  boot,
  cancelFade,
  command,
  lessons,
  message,
  notify,
  patch,
  refresh,
  setLevel,
  useStudio,
  type View,
  type Level,
} from "./studio";
import { Deck, Mixer } from "./components/Deck";
import { Library } from "./components/Library";
import { Copilot } from "./components/Copilot";
import { BeatLab } from "./components/BeatLab";
import { MidiPads } from "./components/MidiPads";
import { Academy, FX, Modal, useKeyboard } from "./components/Tools";
import "./style.css";
const nav = [
  ["Mix Studio", SlidersHorizontal],
  ["Music Library", LibraryBig],
  ["Beat Lab", Drum],
  ["FX Studio", Waves],
  ["DJ Academy", BookOpen],
] as const;
const desc: Record<View, string> = {
  "Mix Studio": "Dual-deck workspace",
  "Beat Lab": "Live rhythm workstation",
  "Music Library": "Your local collection",
  "DJ Academy": "Interactive practice",
  "FX Studio": "Channel effects",
};
function Brand() {
  return (
    <div className="brand">
      <span className="brand-bars">
        {[13, 25, 33, 23, 15].map((h, i) => (
          <i key={i} style={{ height: h }} />
        ))}
      </span>
      <strong>smallkan</strong>
    </div>
  );
}
function Studio() {
  const s = useStudio(),
    [collapsed, setCollapsed] = useState(false),
    [status, setStatus] = useState(audio.ctx.state);
  useKeyboard();
  useEffect(() => {
    void boot();
    const listen = () => setStatus(audio.ctx.state);
    audio.ctx.addEventListener("statechange", listen);
    return () => audio.ctx.removeEventListener("statechange", listen);
  }, []);
  useEffect(() => {
    document.title = s.view + " · smallkan";
  }, [s.view]);
  const view = (v: View) => patch({ view: v });
  async function record() {
    try {
      await audio.recordToggle(async (blob) => {
        if (window.localMusic) {
          try {
            const saved = await window.localMusic.exportRecording(
              new Uint8Array(await blob.arrayBuffer()),
              blob.type.includes("mp4") ? "mp4" : "webm",
            );
            notify(saved ? "Recording saved" : "Recording export cancelled");
          } catch (error) {
            notify(message(error));
          }
          return;
        }
        const url = URL.createObjectURL(blob),
          link = document.createElement("a");
        link.href = url;
        link.download =
          "smallkan-mix-" +
          new Date().toISOString().replace(/[:.]/g, "-") +
          (blob.type.includes("mp4") ? ".mp4" : ".webm");
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        notify("Recording ready to save");
      });
      refresh();
    } catch (e) {
      notify(message(e));
    }
  }
  return (
    <div className={"shell " + (collapsed ? "collapsed" : "")}>
      <header>
        <Brand />
        <div className="header-content">
          <div className="workspace-select">
            <GalleryVerticalEnd size={15} />
            <select
              aria-label="Workspace"
              value={s.view}
              onChange={(e) => view(e.target.value as View)}
            >
              {nav.map(([v]) => (
                <option key={v} value={v}>
                  {v === "Mix Studio" ? "Studio workspace" : v}
                </option>
              ))}
            </select>
            <ChevronDown size={12} />
          </div>
          <span className="header-divider" />
          <label className="clock-control" title="Master tempo">
            <Activity size={16} />
            <input
              key={audio.tempo}
              aria-label="Master BPM"
              type="number"
              min="40"
              max="240"
              step=".1"
              defaultValue={+audio.tempo.toFixed(1)}
              onBlur={(e) => command({ type: "bpm", value: +e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
            />
            <span>BPM</span>
          </label>
          <div className="header-right">
            {!window.localMusic && (
              <a
                className="download-desktop"
                href="https://github.com/Rishabh-0707/smallkan/releases/tag/v0.1.0"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Download Desktop App"
                title="Download Desktop App"
              >
                <Download size={15} aria-hidden="true" />
                <span>Download Desktop App</span>
              </a>
            )}
            <div className="level-select">
              <span className="signal-bars">▂▄▆</span>
              <select
                aria-label="Experience level"
                value={s.level}
                onChange={(e) => setLevel(e.target.value as Level)}
              >
                {["Basic", "Intermediate", "Advanced"].map((l) => (
                  <option key={l} value={l}>
                    {l} mode
                  </option>
                ))}
              </select>
              <ChevronDown size={12} />
            </div>
            <button
              className={"record " + (audio.recording ? "active" : "")}
              onClick={record}
            >
              {audio.recording ? (
                <Square size={9} fill="currentColor" />
              ) : (
                <i />
              )}
              {audio.recording ? "Stop rec" : "Record"}
            </button>
            <button
              className="icon settings"
              title="Studio settings"
              onClick={() => patch({ dialog: "settings" })}
            >
              <Settings2 size={16} />
            </button>
          </div>
        </div>
      </header>
      <aside className="sidebar">
        <div className="navgroup">
          <span className="eyebrow">Workspace</span>
          {nav.slice(0, 4).map(([name, Icon]) => (
            <button
              title={name}
              key={name}
              className={s.view === name ? "navlink active" : "navlink"}
              onClick={() => view(name)}
            >
              <Icon size={17} />
              <span>{name}</span>
              {s.view === name && <i />}
            </button>
          ))}
        </div>
        <div className="navgroup">
          <span className="eyebrow">Learning</span>
          <button
            title="DJ Academy"
            className={"navlink " + (s.view === "DJ Academy" ? "active" : "")}
            onClick={() => view("DJ Academy")}
          >
            <BookOpen size={17} />
            <span>DJ Academy</span>
          </button>
          <button
            title="AI Copilot"
            className="navlink"
            onClick={() => {
              patch({ view: "Mix Studio", copilot: true });
              setTimeout(
                () =>
                  document
                    .querySelector(".copilot")
                    ?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
                30,
              );
            }}
          >
            <Sparkles size={17} />
            <span>AI Copilot</span>
          </button>
        </div>
        <div className="sidebar-bottom">
          <button
            className="navlink"
            title="Product roadmap"
            onClick={() => patch({ dialog: "catalog" })}
          >
            <Route size={16} />
            <span>Roadmap</span>
          </button>
          <button
            className="navlink"
            title="Keyboard shortcuts"
            onClick={() => patch({ dialog: "shortcuts" })}
          >
            <Keyboard size={16} />
            <span>Shortcuts</span>
            <kbd>?</kbd>
          </button>
          <div className="audio-status">
            <span className="engine-icon">
              <AudioLines size={17} />
            </span>
            <div>
              <b>Audio engine</b>
              <small>
                <i />
                {status === "running" ? "Running" : "Ready"} · Local
              </small>
            </div>
          </div>
          <button
            className="collapse"
            title="Toggle sidebar"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <PanelLeftOpen size={16} />
            ) : (
              <PanelLeftClose size={16} />
            )}
            <span>Collapse sidebar</span>
          </button>
        </div>
      </aside>
      <main>
        <div className="breadcrumbs">
          Workspace <ChevronRight size={11} />
          <span>{s.view}</span>
        </div>
        <div className="page-title">
          <div>
            <h1>{s.view}</h1>
            <p>{desc[s.view]}</p>
          </div>
          {s.view === "Mix Studio" && (
            <div className="row">
              <button
                className="ghost plan-button"
                onClick={() => patch({ dialog: "plan" })}
              >
                <Waypoints size={14} />
                Transition plan
              </button>
              <button
                className={"copilot-btn " + (s.copilot ? "enabled" : "")}
                aria-pressed={s.copilot}
                onClick={() => patch({ copilot: !s.copilot })}
              >
                <Sparkles size={14} />
                Copilot
              </button>
            </div>
          )}
        </div>
        {s.learning && s.view !== "DJ Academy" && s.lesson < 11 && (
          <div className="lesson-banner">
            <BookOpen size={17} />
            <div>
              <b>{lessons[s.lesson][0]}</b>
              <span>{lessons[s.lesson][1]}</span>
            </div>
            <button
              title="Pause guidance"
              className="icon"
              onClick={() => patch({ learning: false })}
            >
              <X size={14} />
            </button>
          </div>
        )}
        {s.transitioning && (
          <div className="lesson-banner">
            <Activity size={16} />
            Four-bar blend in progress
            <button onClick={cancelFade}>Cancel blend</button>
          </div>
        )}
        {s.view === "Mix Studio" ? (
          <>
            <div className="decks">
              <Deck id="A" />
              <Deck id="B" />
            </div>
            <Mixer />
            <div className={"lower " + (s.copilot ? "with-copilot" : "")}>
              <Library />
              {s.copilot && <Copilot />}
            </div>
          </>
        ) : s.view === "Music Library" ? (
          <Library full />
        ) : s.view === "Beat Lab" ? (
          <BeatLab />
        ) : s.view === "FX Studio" ? (
          <FX />
        ) : (
          <Academy />
        )}
        <section
          className="panel"
          aria-label="MIDI controls"
          hidden={s.view !== "Mix Studio" && s.view !== "Beat Lab"}
        >
          <MidiPads />
        </section>
      </main>
      <footer>
        <span>
          <i /> {s.ready ? "Workspace ready" : "Loading audio"}
        </span>
        <span>
          <Headphones size={12} /> System output <b>·</b>{" "}
          {audio.ctx.sampleRate / 1000} kHz
        </span>
      </footer>
      <Modal />
      {s.notice && (
        <div role="status" className="toast">
          {s.notice}
          <button
            title="Dismiss"
            className="icon plain"
            onClick={() => patch({ notice: "" })}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Studio />);
