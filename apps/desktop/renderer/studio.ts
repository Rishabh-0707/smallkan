import { PreloadedQueue } from "../../../packages/music-library/preloaded-queue";
import { QueueProgression } from "../../../packages/music-library/queue-progression";
import {
  emptyPreparation,
  readPreparation,
  mutatePreparation,
} from "../../../packages/music-library/preparation";
import type {
  Preparation,
  PreparationAction,
} from "../../../packages/music-library/preparation-types";
import { beatAt, validateTempoChanges } from "../../../packages/audio-engine/grid";
import { maxPadSampleBytes, savedPadSamples, storePadSample, trimPadBuffer, validatePadWav, type SavedPadSample } from "../../../packages/beat-engine/pad-samples";
import { exportArrangementMidi, exportPatternMidi, importPatternMidi, maxPatternMidiBytes } from "../../../packages/beat-engine/pattern-midi";
import {
  readArrangementAutomation,
  readArrangementAutomationMode,
  type ArrangementAutomationMode,
  type ArrangementAutomationPoint,
} from "../../../packages/beat-engine/arrangement-automation";
import { create } from "zustand";
import {
  WebAudioEngine,
  bounds,
  type LiveClipBars,
  maxArrangementBars,
  maxArrangementPatterns,
  maxArrangementTracks,
  normalizeArrangementTrackMix,
  type ArrangementTrackMix,
  type ChannelControl,
  type PadRecordMode,
  type MidiPadSource,
} from "../../../packages/audio-engine/engine";
import {
  bytesFor,
  recoverAnalysisJobs,
  retryAnalysis,
  cancelAnalysis,
  importFile,
  mutateTrack,
} from "../../../packages/music-library/library";
import {
  deckIDs,
  clamp,
  type DeckID,
  type Track,
} from "../../../packages/music-library/types";
import {
  validPattern,
  normalizePattern,
  patternSteps,
  stepCounts,
  type StepCount,
  type Pattern,
  generate,
  voices,
} from "../../../packages/beat-engine/pattern";
import { transition } from "../../../packages/intelligence/rules";
import { compareBlend } from "../../../packages/intelligence/blend-plan";
import { measureMix, readMixPractice, type CoachMode, type MixAttempt } from "../../../packages/intelligence/mix-coach";
import { CoachCapture, coachExcerpt, coachLoopExcerpt, interpolateReplay, peakCoachDrift, type CoachExcerpt, type CoachLoopRange, type CoachReplayAnchor } from "../../../packages/intelligence/coach-timeline";
import { coachRecordingSeconds } from "../../../packages/audio-engine/coach-recording";
import { encodeCoachWav } from "../../../packages/audio-engine/coach-wav";
import { coachLoopNameLimit, storeCoachLoop, type SavedCoachLoop } from "../../../packages/intelligence/coach-loop-library";
import {
  choosePhraseTarget, observeEq, readDrillProgress, recordDrill, reviewBeatmatch, reviewEq, reviewFinal, reviewPhrase, startDrill,
  type CoachDrill, type DrillProgress, type DrillReport, type DrillRun, type EarRun, type EqRun,
} from "../../../packages/intelligence/coach-drills";
export const audio = new WebAudioEngine();
export type View =
  "Mix Studio" | "Music Library" | "Beat Lab" | "FX Studio" | "DJ Academy";
export type Level = "Basic" | "Intermediate" | "Advanced";
export type Dialog =
  "settings" | "shortcuts" | "plan" | "blend" | "catalog" | "edit" | null;
export function readSaved<T>(key: string, def: T): T {
  try {
    return JSON.parse(localStorage.getItem("smallkan." + key) ?? "null") ?? def;
  } catch {
    return def;
  }
}
export function save(k: string, v: unknown) {
  localStorage.setItem("smallkan." + k, JSON.stringify(v));
}
const initial = readSaved("session", {
  A: "practice-0",
  B: "practice-1",
  cross: 0.5,
  master: 0.8,
  bpm: 124,
});
const saved = readSaved<Pattern | null>("pattern", null);
if (validPattern(saved)) audio.pattern = normalizePattern(saved);
export const lessons = [
  [
    "Feel the beat",
    "Strike the Kick pad in Beat Lab. Each hit can mark one pulse.",
    "pad",
  ],
  [
    "Understand BPM",
    "Change Master BPM. A higher value shortens the time between beats.",
    "bpm",
  ],
  [
    "Meet the decks",
    "Load a track into Deck A using its A button in the library. Each deck holds its own song.",
    "loadA",
  ],
  [
    "Play your first song",
    "Start Deck A. Follow the playhead and listen for the pulse.",
    "playA",
  ],
  [
    "Load a second song",
    "Choose a different track and load Deck B. Deck A keeps its place.",
    "loadB",
  ],
  [
    "Match the tempo",
    "With Deck A playing, press Sync on Deck B. Its playback speed follows A.",
    "syncB",
  ],
  [
    "Blend the channels",
    "Play both decks, then move the crossfader past the centre toward B.",
    "blend",
  ],
  [
    "Shape the bass",
    "Turn the Low EQ on Deck A down. Listen to how the kick and bass recede.",
    "eq",
  ],
  [
    "Write a drum pattern",
    "In Beat Lab, toggle a step in the sequencer. Each column is a sixteenth note.",
    "pattern",
  ],
  [
    "Layer a live beat",
    "With a deck playing, start the sequencer. Sixteen steps form a bar. Listen as the full pattern repeats.",
    "layer",
  ],
  [
    "Complete your first mix",
    "With two different tracks playing and the sequencer running, fade fully to B.",
    "finish",
  ],
] as const;
interface State {
  preparation: Preparation;
  prepReady: boolean;
  queueLoading: DeckID | null;
  autoQueue: DeckID | null;
  autoQueueBusy: boolean;
  queueBlend: number;
  queuePhrase: boolean;
  liveClipBars: LiveClipBars;
  liveClipKeyLock: boolean;
  rev: number;
  tracks: Track[];
  view: View;
  level: Level;
  assist: "Manual" | "Learning" | "Assisted" | "Semi-automatic";
  dialog: Dialog;
  blendFrom: DeckID;
  edit: Track | null;
  fav: string[];
  notice: string;
  importing: boolean;
  master: number;
  lesson: number;
  learning: boolean;
  copilot: boolean;
  coachMode: CoachMode | null;
  coachAttempt: MixAttempt | null;
  coachResult: MixAttempt | null;
  coachDrill: DrillRun | null;
  coachReport: DrillReport | null;
  coachReplay: "preparing" | "unavailable" | (Record<CoachExcerpt, boolean> & { endBeat: number }) | null;
  coachReplayPlaying: "once" | "loop" | null;
  coachProgress: DrillProgress;
  coachRuns: number;
  transitioning: boolean;
  activePad: number;
  ready: boolean;
}
export const useStudio = create<State>(() => ({
  preparation: emptyPreparation(),
  prepReady: false,
  queueLoading: null,
  autoQueue: null,
  autoQueueBusy: false,
  queueBlend: -1,
  queuePhrase: false,
  liveClipBars: 0,
  liveClipKeyLock: false,
  rev: 0,
  tracks: [],
  view: "Mix Studio",
  level: readSaved("level", "Basic"),
  assist: readSaved("assist", "Learning"),
  dialog: null,
  blendFrom: "A",
  edit: null,
  fav: readSaved("favourites", []),
  notice: "",
  importing: false,
  master: clamp(initial.master, 0, 1),
  lesson: clamp(readSaved("lesson", 0), 0, 11),
  learning: false,
  copilot: true,
  coachMode: null,
  coachAttempt: null,
  coachResult: null,
  coachDrill: null,
  coachReport: null,
  coachReplay: null,
  coachReplayPlaying: null,
  coachProgress: readDrillProgress(readSaved("coachPath", null)),
  coachRuns: (() => {
    const count = readSaved<unknown>("coachRuns", 0);
    return typeof count === "number" && Number.isSafeInteger(count) ? clamp(count, 0, 9999) : 0;
  })(),
  transitioning: false,
  activePad: -1,
  ready: false,
}));
export const state = useStudio.getState,
  patch = useStudio.setState;
export const refresh = () => patch((s) => ({ rev: s.rev + 1 }));
export const queueProgression = new QueueProgression({
  next: async () => {
    const saved = await readPreparation();
    patch({ preparation: saved.data });
    return saved.data.queue[0];
  },
  load: async (id, item, current) => {
    const track = state().tracks.find((t) => t.id === item.trackId);
    if (!track)
      throw Error(
        "Queued track is unavailable. Restore it or remove the entry.",
      );
    if (state().queueLoading) return false;
    patch({ queueLoading: id });
    try {
      return await loadDeck(id, track, true, current);
    } finally {
      patch({ queueLoading: null });
    }
  },
  consume: (id) => changePreparation({ type: "consumeHead", id }),
  play: async (id, current) => {
    await audio.toggle(id, current);
    refresh();
  },
  changed: (autoQueue, autoQueueBusy) => patch({ autoQueue, autoQueueBusy }),
  notice: notify,
});
export const preloadedQueue = new PreloadedQueue({
  head: async () => {
    const saved = await readPreparation();
    patch({ preparation: saved.data });
    return saved.data.queue[0];
  },
  track: (id) => state().tracks.find((t) => t.id === id),
  decode: (track) => audio.prepare(() => bytesFor(track), track),
  consume: (id) => changePreparation({ type: "consumeHead", id }),
  remaining: (id) => audio.handoffRemaining(id),
  schedule: (id, track, buffer, seconds, done) => {
    const to = audio.scheduleHandoff(
      id, track, buffer, seconds,
      () => {
        snapshot();
        refresh();
        done();
      },
      state().queuePhrase,
    );
    const cues = readSaved<(number | null)[]>("cues." + track.id, []);
    if (cues.length === 4) audio.channels[to].cues = cues;
    snapshot();
    refresh();
    return to;
  },
  restore: (item) => changePreparation({ type: "restoreHead", item }),
  cancel: () => audio.cancelHandoff(),
  changed: (autoQueue) => patch({ autoQueue }),
  notice: notify,
});
export function armQueue(
  deck: DeckID | null,
  blend = state().queueBlend,
  alignPhrases = state().queuePhrase,
) {
  if (deck) {
    stopCoachReplay();
    resetCoachAttempt();
  }
  if (deck && reviewedBlendPending) cancelFade();
  queueProgression.arm(null);
  preloadedQueue.arm(null);
  patch({ queueBlend: blend, queuePhrase: alignPhrases });
  if (blend < 0) queueProgression.arm(deck);
  else preloadedQueue.arm(deck, blend);
}
const preloadTimer = setInterval(() => void preloadedQueue.tick(), 100);
window.addEventListener("beforeunload", () => {
  clearInterval(preloadTimer);
  stopCoachCapture();
  stopCoachReplay();
  preloadedQueue.arm(null);
});
audio.onTransportEnd = (id) => {
  resetCoachAttempt();
  refresh();
  void queueProgression.ended(id);
};
audio.onTrackStarted = (id, track) => {
  void changePreparation({
    type: "played",
    event: { trackId: track.id, deckId: id, at: Date.now() },
  });
};
audio.onFollowError = notify;
audio.onKeyLockError = notify;
let flash: ReturnType<typeof setTimeout>,
  padTimer: ReturnType<typeof setTimeout>,
  fade: ReturnType<typeof setInterval> | undefined;
let reviewedBlendPending = false;
export function notify(notice: string) {
  patch({ notice });
  clearTimeout(flash);
  flash = setTimeout(() => patch({ notice: "" }), 4500);
}
function snapshot() {
  save("session", {
    A: audio.channels.A.track?.id,
    B: audio.channels.B.track?.id,
    cross: audio.cross,
    master: state().master,
    bpm: audio.tempo,
  });
}
export function note(event: string) {
  if (state().learning && lessons[state().lesson]?.[2] === event) {
    const next = state().lesson + 1;
    patch({ lesson: next, learning: next < lessons.length });
    save("lesson", next);
    notify(
      next === 11
        ? "First guided mix complete"
        : "Exercise complete · " + lessons[next][0],
    );
  }
}
function upsert(t: Track) {
  patch((s) => ({
    tracks: s.tracks.some((x) => x.id === t.id)
      ? s.tracks.map((x) => (x.id === t.id ? t : x))
      : [...s.tracks, t],
  }));
  for (const id of deckIDs) {
    const channel = audio.channels[id], previous = channel.track;
    if (previous?.id !== t.id) continue;
    resetCoachAttempt();
    if (reviewedBlendPending) cancelFade();
    if (preloadedQueue.deck && channel.playing && channel.followBpm !== null && (
      previous.bpm !== t.bpm || previous.firstBeat !== t.firstBeat ||
      JSON.stringify(previous.tempoChanges ?? []) !== JSON.stringify(t.tempoChanges ?? [])
    )) armQueue(null);
    if (channel.buffer) audio.preparePhrases(t, channel.buffer);
    channel.track = t;
  }
  refresh();
}
export async function correct(
  t: Track,
  bpm: number,
  key: string | null,
  firstBeat: number | null = t.firstBeat,
  tempoChanges: Track["tempoChanges"] = t.tempoChanges,
) {
  if (
    firstBeat !== null &&
    (!Number.isFinite(firstBeat) || firstBeat < 0 || firstBeat >= t.duration)
  )
    throw Error("First beat must be inside the track");
  validateTempoChanges(tempoChanges, t.duration, firstBeat ?? 0);
  t = state().tracks.find((row) => row.id === t.id) ?? t;
  if (!(bpm >= 30 && bpm <= 300)) throw Error("BPM must be between 30 and 300");
  let edited: Track = {
    ...t,
    bpm,
    key,
    status: "Manual",
    firstBeat,
    tempoChanges,
  };
  if (t.source === "practice")
    save("correction." + t.id, {
      bpm,
      key,
      status: "Manual",
      firstBeat: edited.firstBeat,
      tempoChanges,
    });
  else
    edited = await mutateTrack(t.id, (current) => ({
      ...current,
      bpm,
      key,
      status: "Manual",
      firstBeat,
      tempoChanges,
    }));
  upsert(edited);
}
export async function loadDeck(
  id: DeckID,
  t: Track,
  remember = true,
  accept?: () => boolean,
) {
  resetCoachAttempt();
  if (!accept && preloadedQueue.deck) armQueue(null);
  if (!accept && queueProgression.deck === id) queueProgression.arm(null);
  cancelFade();
  try {
    if (await audio.load(id, t, () => bytesFor(t), accept)) {
      resetCoachAttempt(true);
      const ch = audio.channels[id];
      const cues = readSaved<(number | null)[]>("cues." + t.id, []);
      if (cues.length === 4) ch.cues = cues;
      if (remember) {
        snapshot();
        note("load" + id);
      }
      refresh();
      return true;
    }
    return false;
  } catch (e) {
    notify("Cannot load " + t.title + " · " + message(e));
    return false;
  }
}
export function canStageCopilotTrack(id: DeckID) {
  const s = state();
  return s.assist !== "Manual" && !s.autoQueue && !s.queueLoading &&
    !s.transitioning && !audio.channels[id].playing;
}
export async function stageCopilotTrack(id: DeckID, track: Track) {
  if (!canStageCopilotTrack(id)) return;
  if (await loadDeck(id, track, true, () => canStageCopilotTrack(id)))
    notify(`Deck ${id} ready · ${track.title}`);
}
export async function boot() {
  void restorePadSamples();
  try {
    const res = await fetch("./practice/catalog.json");
    if (!res.ok) throw Error("Practice library unavailable");
    const originals: Track[] = (await res.json()).map((t: Track) => ({
      ...t,
      ...readSaved("correction." + t.id, {}),
    }));
    let local: Track[] = [];
    try {
      local = await recoverAnalysisJobs();
    } catch (e) {
      notify(message(e));
    }
    try {
      patch({ preparation: (await readPreparation()).data, prepReady: true });
    } catch (e) {
      notify(message(e));
    }
    const tracks = [...originals, ...local];
    patch({ tracks });
    await Promise.all(
      deckIDs.map((id, i) =>
        loadDeck(
          id,
          tracks.find((t) => t.id === initial[id]) ?? originals[i],
          false,
        ),
      ),
    );
    audio.mix(initial.cross);
    audio.volume(state().master);
    audio.setTempo(initial.bpm);
    patch({ ready: true });
    refresh();
  } catch (e) {
    notify(message(e));
  }
}
export const message = (e: unknown) =>
  e instanceof Error ? e.message : String(e);

type LoadedPadSample = SavedPadSample & { buffer: AudioBuffer };
const padSamples = new Map<number, LoadedPadSample>();
const busyPads = new Set<number>();
let padSamplesReady = false;
let restoreSamples: Promise<void> | undefined;

export function padSampleState(voice: number) {
  return { sample: padSamples.get(voice), busy: !padSamplesReady || busyPads.has(voice) };
}
export async function launchPerformanceClip(voice: number, bars?: LiveClipBars) {
  if (padSampleState(voice).busy) return;
  const { liveClipBars, liveClipKeyLock } = state();
  try {
    await audio.launchLiveClip(voice, bars ?? liveClipBars, liveClipKeyLock);
  } catch (error) {
    notify(message(error));
  }
}

async function decodePadWav(wav: Blob) {
  if (!(wav instanceof Blob) || wav.size > maxPadSampleBytes) throw Error("Use a WAV file up to 8 MiB");
  const bytes = await wav.arrayBuffer();
  validatePadWav(bytes);
  return audio.ctx.decodeAudioData(bytes);
}

function restorePadSamples() {
  return (restoreSamples ??= (async () => {
    try {
      const samples = await savedPadSamples();
      let skipped = false;
      for (const sample of samples) {
        try {
          if (!sample || !Number.isInteger(sample.voice) || sample.voice < 0 || sample.voice >= 16 || typeof sample.name !== "string")
            throw Error("Invalid saved pad assignment");
          const buffer = await decodePadWav(sample.wav);
          const end = Math.min(sample.end, buffer.duration);
          const trimmed = trimPadBuffer(audio.ctx, buffer, sample.start, end);
          audio.setPadSample(sample.voice, trimmed);
          padSamples.set(sample.voice, { ...sample, end, buffer });
        } catch {
          skipped = true;
        }
      }
      if (skipped) notify("Some saved pad samples could not be loaded");
    } catch (error) {
      notify(message(error));
    } finally {
      padSamplesReady = true;
      refresh();
    }
  })());
}

async function changePadSample(voice: number, update: () => Promise<LoadedPadSample | null>, savedNotice = "Pad sample saved") {
  if (!Number.isInteger(voice) || voice < 0 || voice >= 16 || !padSamplesReady || busyPads.has(voice)) return;
  busyPads.add(voice);
  refresh();
  try {
    const sample = await update();
    if (sample) {
      const { buffer, ...saved } = sample;
      const trimmed = trimPadBuffer(audio.ctx, buffer, saved.start, saved.end);
      await storePadSample(voice, saved);
      padSamples.set(voice, sample);
      audio.setPadSample(voice, trimmed);
      notify(savedNotice);
    } else {
      await storePadSample(voice, null);
      padSamples.delete(voice);
      audio.setPadSample(voice, null);
      notify("Built-in pad sound restored");
    }
  } catch (error) {
    notify(message(error));
  } finally {
    busyPads.delete(voice);
    refresh();
  }
}

export function assignPadSample(voice: number, file: File) {
  return changePadSample(voice, async () => {
    const buffer = await decodePadWav(file);
    return { voice, name: file.name.slice(0, 120), wav: file.slice(0, file.size, "audio/wav"), start: 0, end: buffer.duration, buffer };
  });
}

export function savePadSampleTrim(voice: number, start: number, end: number) {
  return changePadSample(voice, async () => {
    const sample = padSamples.get(voice);
    if (!sample) throw Error("Load a sample before trimming");
    return { ...sample, start, end };
  });
}

export function resetPadSample(voice: number) {
  return changePadSample(voice, async () => null);
}

export function assignPadSlice(sourceVoice: number, targetVoice: number, start: number, end: number) {
  return changePadSample(targetVoice, async () => {
    const source = padSamples.get(sourceVoice);
    if (!source) throw Error("Load a WAV before assigning a slice");
    return { ...source, voice: targetVoice, start, end };
  }, `Slice assigned to ${voices[targetVoice]}`);
}

export async function previewPadSlice(voice: number, start: number, end: number) {
  try {
    const sample = padSamples.get(voice);
    if (!sample) return;
    const slice = trimPadBuffer(audio.ctx, sample.buffer, start, end);
    if (audio.ctx.state !== "running") await audio.resumeAudio();
    audio.previewSample(slice, audio.pattern.volumes[voice] ?? 1);
  } catch (error) {
    notify(message(error));
  }
}

export async function previewPadSample(voice: number) {
  try {
    if (audio.ctx.state !== "running") await audio.resumeAudio();
    audio.hit(voice, audio.ctx.currentTime, audio.pattern.volumes[voice] ?? 1);
  } catch (error) {
    notify(message(error));
  }
}

export async function importFiles(files: File[]) {
  if (state().importing || !files.length) return;
  patch({ importing: true });
  const results: string[] = [];
  try {
    for (const f of files) {
      try {
        results.push(await importFile(f, audio.ctx, state().tracks, upsert));
      } catch (e) {
        results.push(f.name + " · " + message(e));
      }
    }
  } finally {
    patch({ importing: false });
    notify(results.join(" · "));
  }
}
export async function importPlaylistMedia(
  files: File[],
  current: () => boolean,
): Promise<Map<string, string>> {
  if (state().importing) throw Error("A media import is already running");
  if (files.length > 2000) throw Error("Choose at most 2,000 files");
  const resolved = new Map<string, string>();
  patch({ importing: true });
  try {
    for (const file of files) {
      if (!current()) break;
      if (!file.size || file.size > 100 * 1024 * 1024)
        throw Error("Choose nonempty media under 100 MB");
      const hash = await crypto.subtle.digest(
        "SHA-256",
        await file.arrayBuffer(),
      );
      const id = Array.from(new Uint8Array(hash), (v) =>
        v.toString(16).padStart(2, "0"),
      ).join("");
      await importFile(file, audio.ctx, state().tracks, upsert);
      if (!state().tracks.some((t) => t.id === id))
        throw Error("Media import failed");
      resolved.set(file.name, id);
    }
  } finally {
    patch({ importing: false });
  }
  return resolved;
}
export function setLevel(level: Level) {
  patch({ level });
  save("level", level);
}
export function setAssist(assist: State["assist"]) {
  cancelFade();
  if (assist === "Manual") setCoachMode(null);
  patch({ assist });
  save("assist", assist);
}
export function favorite(id: string) {
  const fav = state().fav.includes(id)
    ? state().fav.filter((x) => x !== id)
    : [...state().fav, id];
  patch({ fav });
  save("favourites", fav);
}
export function cancelFade() {
  clearInterval(fade);
  if (reviewedBlendPending) {
    reviewedBlendPending = false;
    audio.cancelHandoff();
  }
  if (state().transitioning) patch({ transitioning: false });
}
export function setCoachMode(coachMode: CoachMode | null) {
  stopCoachCapture();
  stopCoachReplay();
  reviewAudio = null;
  const coachDrill = coachMode && coachMode !== "guided" && coachMode !== "ear"
    ? startDrill(coachMode) : null;
  patch({ coachMode, coachDrill, coachAttempt: null, coachResult: null, coachReport: null, coachReplay: null });
}

function resetCoachAttempt(trackChanged = false) {
  stopCoachCapture();
  const { coachAttempt, coachDrill: drill, coachReport } = state();
  if (coachReport) return;
  if (drill?.id === "beatmatch" && drill.start) {
    patch({ coachAttempt: null, coachDrill: { ...drill, start: null } });
  } else if (drill?.id === "final" && (trackChanged || drill.ear.start || drill.beatmatch)) {
    patch({ coachAttempt: null, coachDrill: trackChanged ? startDrill("final") : {
      ...drill, ear: { ...drill.ear, start: null }, beatmatch: null, handoff: null,
    } });
  } else if ((drill?.id === "phrase" && drill.target) || (drill?.id === "eq" && drill.evidence)) {
    patch({ coachAttempt: null, coachDrill: startDrill(drill.id) });
  } else if (coachAttempt) patch({ coachAttempt: null });
}

export function coachMatch() {
  const { A, B } = audio.channels;
  if (audio.ctx.state !== "running" || !A.playing || !B.playing || !A.track || !B.track ||
      A.track.id === B.track.id || A.loop || B.loop) return null;
  const now = audio.ctx.currentTime;
  return measureMix(
    { track: A.track, position: A.audiblePositionAt(now), rate: A.currentRate },
    { track: B.track, position: B.audiblePositionAt(now), rate: B.currentRate },
  );
}

let coachCapture: {
  trace: CoachCapture;
  recording: ReturnType<typeof audio.startCoachRecording>;
  peakGap: number;
  peakTime: number;
  handoffTime: number | null;
  anchors: CoachReplayAnchor[];
} | null = null;
let coachSampling: ReturnType<typeof setInterval> | undefined;
let reviewAudio: {
  buffer: AudioBuffer;
  ranges: Record<CoachExcerpt, ReturnType<typeof coachExcerpt>>;
  anchors: CoachReplayAnchor[];
} | null = null;
let playingExcerpt: ReturnType<typeof audio.playCoachExcerpt> | null = null;
let editingReplay = false;
let replayRequest = 0;

export function stopCoachReplay() {
  replayRequest++;
  playingExcerpt?.stop();
  playingExcerpt = null;
  editingReplay = false;
  if (state().coachReplayPlaying) patch({ coachReplayPlaying: null });
}

export function coachReplayBlocked() {
  return audio.channels.A.playing || audio.channels.B.playing ||
    audio.sequence || audio.metronome;
}

export function updateCoachReplayLoop(selection: CoachLoopRange) {
  if (!editingReplay || state().coachReplayPlaying !== "loop" || !reviewAudio) return;
  const range = coachLoopExcerpt(reviewAudio.anchors, reviewAudio.buffer.duration, selection);
  if (range) playingExcerpt?.setLoopRange(range.start, range.duration);
}

export async function playCoachReplay(selection: CoachExcerpt | number | CoachLoopRange, loop = false) {
  const review = reviewAudio;
  if (!review || coachReplayBlocked()) return;
  const moment = typeof selection === "number"
    ? interpolateReplay(review.anchors, "beat", selection) : null;
  const range = typeof selection === "number"
    ? moment === null ? null : coachExcerpt(review.buffer.duration, moment)
    : typeof selection === "string" ? review.ranges[selection]
    : coachLoopExcerpt(review.anchors, review.buffer.duration, selection);
  if (!range) return;
  stopCoachReplay();
  const request = replayRequest;
  try {
    if (audio.ctx.state !== "running") await audio.resumeAudio();
    if (request !== replayRequest || reviewAudio !== review || coachReplayBlocked()) return;
    startCoachExcerpt(review.buffer, range.start, range.duration, loop, true);
  } catch (error) {
    notify(message(error));
  }
}

function startCoachExcerpt(buffer: AudioBuffer, offset: number, duration: number, loop: boolean, editable: boolean) {
  const excerpt = audio.playCoachExcerpt(buffer, offset, duration, loop, () => {
    if (playingExcerpt === excerpt) {
      playingExcerpt = null;
      editingReplay = false;
      patch({ coachReplayPlaying: null });
    }
  });
  playingExcerpt = excerpt;
  editingReplay = editable;
  patch({ coachReplayPlaying: loop ? "loop" : "once" });
}

export async function playSavedCoachLoop(wav: Blob, loop: boolean) {
  if (coachReplayBlocked()) return;
  stopCoachReplay();
  const request = replayRequest;
  try {
    if (audio.ctx.state !== "running") await audio.resumeAudio();
    const buffer = await audio.ctx.decodeAudioData(await wav.arrayBuffer());
    if (request !== replayRequest || coachReplayBlocked()) return;
    startCoachExcerpt(buffer, 0, buffer.duration, loop, false);
  } catch (error) {
    if (request === replayRequest) notify(message(error));
  }
}

export async function saveCoachReviewLoop(name: string, selection: CoachLoopRange) {
  const review = reviewAudio;
  const title = name.trim();
  if (!title || title.length > coachLoopNameLimit) throw Error("Enter a name for the loop.");
  const range = review && coachLoopExcerpt(review.anchors, review.buffer.duration, selection);
  if (!review || !range) throw Error("Select a recorded loop range to save.");
  const clip = encodeCoachWav(review.buffer, range.start, range.duration);
  const saved: SavedCoachLoop = {
    id: globalThis.crypto.randomUUID(),
    name: title,
    createdAt: Date.now(),
    ...clip,
  };
  await storeCoachLoop(saved);
  return saved;
}

function stopCoachCapture() {
  clearInterval(coachSampling);
  coachSampling = undefined;
  coachCapture?.recording?.discard();
  coachCapture = null;
}

function sampleCoachCapture(capture: NonNullable<typeof coachCapture>, match: NonNullable<ReturnType<typeof coachMatch>>, finishing = false) {
  capture.trace.sample(match);
  const now = audio.ctx.currentTime;
  if (capture.recording) {
    const seconds = now - capture.recording.start;
    const beat = Math.max(0, match.beat - capture.trace.start);
    const last = capture.anchors.at(-1);
    if (last && last.seconds <= coachRecordingSeconds &&
        seconds > last.seconds && beat >= last.beat &&
        (finishing || seconds - last.seconds >= 0.09))
      capture.anchors.push({ beat, seconds });
  }
  if (match.phaseGap > capture.peakGap) {
    capture.peakGap = match.phaseGap;
    capture.peakTime = now;
  }
}

function startCoachCapture(beat: number) {
  let recording = null;
  try {
    recording = audio.startCoachRecording();
  } catch {
    // Scoring and the timeline remain available without a supported recorder.
  }
  const capture = { trace: new CoachCapture(beat), recording, peakGap: -1, peakTime: audio.ctx.currentTime, handoffTime: null, anchors: [{ beat: 0, seconds: 0 }] };
  coachCapture = capture;
  coachSampling = setInterval(() => {
    const match = coachMatch();
    if (match) sampleCoachCapture(capture, match);
  }, 100);
  return capture;
}

async function finishCoachReplay(capture: NonNullable<typeof coachCapture>, report: DrillReport) {
  const recording = capture.recording;
  const bassTime = capture.trace.bassSwap === null
    ? capture.handoffTime ?? audio.ctx.currentTime : audio.ctx.currentTime;
  // Transfer ownership from the active fade before resetting its sampling.
  capture.recording = null;
  stopCoachCapture();
  patch({ coachReplay: recording ? "preparing" : "unavailable" });
  if (!recording) return;
  const buffer = await recording.finish().catch(() => null);
  if (state().coachReport !== report) return;
  const drift = buffer && coachExcerpt(buffer.duration, capture.peakTime - recording.start);
  const bass = buffer && report.skills?.eq === false
    ? coachExcerpt(buffer.duration, bassTime - recording.start) : null;
  const endBeat = buffer && interpolateReplay(capture.anchors, "seconds", Math.min(buffer.duration, coachRecordingSeconds, capture.anchors.at(-1)!.seconds));
  if (!buffer || (!drift && !bass && !endBeat)) {
    patch({ coachReplay: "unavailable" });
    return;
  }
  reviewAudio = { buffer, ranges: { drift, bass }, anchors: capture.anchors };
  patch({ coachReplay: { drift: !!drift, bass: !!bass, endBeat: endBeat || 0 } });
}

function markEarWork(action: "manualTempo" | "manualCue" | "assisted") {
  const { coachDrill: drill, coachReport } = state();
  if (coachReport) return;
  if (drill?.id === "beatmatch" && !drill[action])
    patch({ coachDrill: { ...drill, [action]: true } });
  if (drill?.id === "final" && !drill.ear[action])
    patch({ coachDrill: { ...drill, ear: { ...drill.ear, [action]: true } } });
}

function saveDrillReport(id: CoachDrill, coachReport: DrillReport) {
  const coachProgress = recordDrill(state().coachProgress, id, coachReport);
  patch({ coachProgress, coachReport, coachAttempt: null });
  save("coachPath", coachProgress);
}

export function checkCoachBeatmatch() {
  const { coachDrill: drill, coachReport, autoQueue, transitioning } = state();
  if (!drill || (drill.id !== "beatmatch" && (drill.id !== "final" || drill.beatmatch)) ||
      coachReport || autoQueue || transitioning) return;
  const sample = coachMatch();
  if (!sample) return;
  const ear = drill.id === "final" ? drill.ear : drill;
  const run: EarRun = { ...ear, assisted: ear.assisted || audio.channels.B.followBpm !== null };
  if (!run.start) {
    const started = { ...run, start: sample };
    patch({ coachDrill: drill.id === "final" ? { ...drill, ear: started } : started });
    return;
  }
  const outcome = reviewBeatmatch(run, sample);
  if (outcome) {
    if (drill.id === "final") patch({ coachDrill: { ...drill, ear: run, beatmatch: outcome } });
    else saveDrillReport("beatmatch", outcome);
  }
}

export function armCoachHandoff() {
  const { coachDrill: drill, coachReport, autoQueue, transitioning } = state();
  if (!drill || drill.id === "beatmatch" || (drill.id === "final" && !drill.beatmatch) ||
      coachReport || autoQueue || transitioning || audio.cross > 0.1) return;
  const match = coachMatch();
  const { A, B } = audio.channels;
  if (!match || !A.track || !A.buffer) return;
  const evidence = { outBase: A.settings.low, inBase: B.settings.low, incomingTrim: false, bassSwap: false };
  if (drill.id !== "phrase" && Math.min(evidence.outBase, evidence.inBase) - bounds.low[0] < 4)
    return notify("Raise the decks’ low EQ settings before starting, so each has room for a 4 dB cut.");
  if (drill.id === "eq") {
    patch({ coachAttempt: null, coachDrill: { id: "eq", evidence } });
    return;
  }
  const target = choosePhraseTarget(match.beat, beatAt(A.track, A.buffer.duration), audio.deckPhraseBeats("A"));
  if (!target) return notify("There is no marker ahead with a full bar left. Rewind Deck A and try again.");
  stopCoachCapture();
  patch({ coachAttempt: null, coachDrill: drill.id === "final"
    ? { ...drill, handoff: { target, evidence } }
    : { id: "phrase", target } });
}

function coachFader(previousCross: number) {
  const s = state();
  const drill = s.coachDrill;
  if (!s.coachMode || s.coachResult || s.coachReport || s.autoQueue || s.transitioning ||
      drill?.id === "beatmatch" || (drill?.id === "phrase" && !drill.target) ||
      (drill?.id === "eq" && !drill.evidence) ||
      (drill?.id === "final" && (!drill.handoff || !drill.beatmatch))) return;
  const match = coachMatch();
  if (!match) return resetCoachAttempt();
  const markers = audio.deckPhraseBeats("A");
  const { A, B } = audio.channels;
  const { attempt, result } = readMixPractice(s.coachAttempt, {
    ...match, previousCross, cross: audio.cross,
    phrase: markers.length ? markers.some((beat) => Math.abs(beat - match.beat) <= 1) : null,
    bassCut: Math.min(A.settings.low, B.settings.low) <= -4,
  });
  const updateEq = (evidence: EqRun) =>
    audio.cross <= 0.1 && s.coachAttempt
      ? { ...evidence, incomingTrim: false, bassSwap: false }
      : observeEq(evidence, audio.cross, A.settings.low, B.settings.low);
  if (drill?.id === "final" && drill.handoff && drill.beatmatch) {
    const { target } = drill.handoff;
    const evidence = updateEq(drill.handoff.evidence);
    const mix = result ?? attempt;
    if (mix) {
      const capture = coachCapture ?? startCoachCapture(mix.startBeat);
      sampleCoachCapture(capture, match, !!result);
      if (audio.cross >= 0.5 && capture.handoffTime === null)
        capture.handoffTime = audio.ctx.currentTime;
      if (evidence.bassSwap && !drill.handoff.evidence.bassSwap)
        capture.trace.bassSwap = match.beat - mix.startBeat;
      if (result) {
        const timeline = capture.trace.timeline(result.lastBeat, target.beat);
        const measured = { ...result, bpmGap: capture.trace.bpmGap, phaseGap: peakCoachDrift(timeline.points).gap };
        const report = { ...reviewFinal(drill.beatmatch, target, evidence, measured, B.settings.low), timeline };
        saveDrillReport("final", report);
        void finishCoachReplay(capture, report);
        return;
      }
    } else stopCoachCapture();
    patch({ coachAttempt: attempt, coachDrill: { ...drill, handoff: { target, evidence } } });
  } else if (drill?.id === "phrase" && drill.target && result) {
    saveDrillReport("phrase", reviewPhrase(drill.target, result.startBeat, result.lastBeat));
  } else if (drill?.id === "eq" && drill.evidence) {
    const evidence = updateEq(drill.evidence);
    if (result) saveDrillReport("eq", reviewEq(evidence, B.settings.low, result.lastBeat - result.startBeat));
    else patch({ coachAttempt: attempt, coachDrill: { ...drill, evidence } });
  } else if (result) {
    const coachRuns = Math.min(9999, s.coachRuns + 1);
    patch({ coachAttempt: null, coachResult: result, coachRuns });
    save("coachRuns", coachRuns);
  } else if (attempt || s.coachAttempt) patch({ coachAttempt: attempt });
}

type Command =
  | { type: "play" | "sync" | "cue" | "follow" | "keyLock" | "loopToggle"; id: DeckID }
  | { type: "seek" | "loop" | "loopSize" | "hot"; id: DeckID; value: number }
  | { type: "control"; id: DeckID; control: ChannelControl; value: number }
  | { type: "cross" | "master" | "bpm"; value: number }
  | { type: "pad"; value: number; velocity?: number; inputOffsetMs?: number; midi?: MidiPadSource }
  | { type: "sequence" | "metronome" }
  | { type: "padRecord"; countIn?: boolean; mode: PadRecordMode }
  | { type: "undoPadRecording" }
  | { type: "patternLength" | "swing"; value: number };
export async function command(c: Command) {
  if (c.type === "play" || c.type === "sequence" || c.type === "metronome") stopCoachReplay();
  if (c.type !== "loopSize" || audio.channels[c.id].loop) {
    if (preloadedQueue.deck) armQueue(null);
    if ("id" in c) queueProgression.manual(c.id);
  }
  try {
    if ("value" in c && !Number.isFinite(c.value))
      throw Error("Invalid control value");
    if (("id" in c && c.type !== "control") ||
        (c.type === "control" && c.control === "rate") || c.type === "bpm")
      resetCoachAttempt();
    switch (c.type) {
      case "play": {
        const wasPlaying = audio.channels[c.id].playing;
        cancelFade();
        // Cancelling a scheduled blend can already pause its incoming source.
        if (!wasPlaying || audio.channels[c.id].playing) await audio.toggle(c.id);
        if (audio.channels[c.id].playing) {
          note("play" + c.id);
          if (c.id === "B") markEarWork("manualCue");
        }
        break;
      }
      case "seek":
        cancelFade();
        if (c.id === "B" && Math.abs(c.value - audio.channels.B.at) > 0.005)
          markEarWork("manualCue");
        audio.seek(c.id, c.value);
        break;
      case "cue":
        cancelFade();
        audio.channels[c.id].pause();
        audio.seek(c.id, audio.channels[c.id].cues[0] ?? 0);
        break;
      case "keyLock":
        if (reviewedBlendPending) cancelFade();
        await audio.setKeyLock(c.id, !audio.channels[c.id].keyLock);
        break;
      case "follow":
        cancelFade();
        if (!audio.follow(c.id, audio.channels[c.id].followBpm === null))
          notify("Set master BPM within ±25% of every track tempo segment.");
        else if (c.id === "B" && audio.channels.B.followBpm !== null) markEarWork("assisted");
        break;
      case "sync":
        cancelFade();
        if (!audio.sync(c.id))
          notify(
            "Set a BPM for this track and keep the tempo change within 25%.",
          );
        else {
          markEarWork("assisted");
          if (c.id === "B" && audio.channels.A.playing) note("syncB");
        }
        break;
      case "loop":
        cancelFade();
        audio.channels[c.id].setLoop(c.value);
        break;
      case "loopToggle": {
        cancelFade();
        const ch = audio.channels[c.id];
        ch.setLoop(ch.loop ? 0 : ch.loopBeats);
        break;
      }
      case "loopSize": {
        if (![1, 2, 4, 8, 16, 32].includes(c.value)) return;
        const ch = audio.channels[c.id];
        ch.loopBeats = c.value;
        if (ch.loop) {
          cancelFade();
          ch.setLoop(c.value);
        }
        break;
      }
      case "hot": {
        cancelFade();
        if (!Number.isInteger(c.value) || c.value < 0 || c.value > 3) return;
        const ch = audio.channels[c.id];
        const t = ch.cues[c.value];
        if (t !== null) ch.seek(t);
        else ch.cues[c.value] = ch.at;
        save("cues." + ch.track?.id, ch.cues);
        break;
      }
      case "control":
        cancelFade();
        if (c.id === "B" && c.control === "rate" &&
            Math.abs(clamp(c.value, ...bounds.rate) - audio.channels.B.currentRate) > 0.0001)
          markEarWork("manualTempo");
        audio.set(c.id, c.control, c.value);
        if (c.control === "low" && state().coachAttempt) coachFader(audio.cross);
        if (c.id === "A" && c.control === "low" && c.value < -1) note("eq");
        break;
      case "cross": {
        cancelFade();
        const previousCross = audio.cross;
        audio.mix(c.value);
        coachFader(previousCross);
        if (
          audio.channels.A.playing &&
          audio.channels.B.playing &&
          audio.channels.A.track?.id !== audio.channels.B.track?.id
        ) {
          if (c.value > 0.55) note("blend");
          if (c.value > 0.97 && audio.sequence) note("finish");
        }
        snapshot();
        break;
      }
      case "master":
        patch({ master: clamp(c.value, 0, 1) });
        audio.volume(c.value);
        snapshot();
        break;
      case "bpm":
        cancelFade();
        audio.setTempo(c.value);
        note("bpm");
        snapshot();
        break;
      case "pad":
        if (!Number.isInteger(c.value) || c.value < 0 || c.value > 15) return;
        if (c.velocity !== undefined &&
          (!Number.isFinite(c.velocity) || c.velocity <= 0 || c.velocity > 1)) return;
        await audio.pad(c.value, c.velocity, c.inputOffsetMs, c.midi);
        patch({ activePad: c.value });
        clearTimeout(padTimer);
        padTimer = setTimeout(() => patch({ activePad: -1 }), 120);
        if (c.value === 0) note("pad");
        break;
      case "padRecord":
        audio.setPadRecording(!audio.padRecording, c.countIn, c.mode);
        break;
      case "undoPadRecording":
        audio.undoPadRecording();
        break;
      case "metronome":
        await audio.metronomeToggle();
        break;
      case "patternLength":
        if (stepCounts.includes(c.value as StepCount))
          audio.setPattern({ ...audio.pattern, steps: c.value as StepCount });
        break;
      case "swing":
        audio.setPattern({ ...audio.pattern, swing: clamp(c.value, 0, 0.5) });
        break;
      case "sequence":
        await audio.sequenceToggle();
        if (
          audio.sequence &&
          (audio.channels.A.playing || audio.channels.B.playing)
        )
          note("layer");
        break;
    }
    refresh();
  } catch (e) {
    notify(message(e));
  }
}
export function preset(genre: string, seed?: number) {
  audio.replacePattern({
    ...generate(genre, seed, patternSteps(audio.pattern)),
    swing: audio.pattern.swing ?? 0,
  });
  refresh();
}
export function canApplyCopilotBeat() {
  return state().assist !== "Manual" && !audio.padRecording &&
    audio.arrangementPosition === null && !audio.queuedPatternName;
}
export function applyCopilotBeat(name: string, pattern: Pattern) {
  if (!canApplyCopilotBeat()) return;
  const next = {
    ...pattern,
    steps: patternSteps(audio.pattern),
    swing: audio.pattern.swing ?? 0,
  };
  try {
    if (audio.sequence) audio.queuePattern(name, next);
    else audio.replacePattern(next);
    refresh();
    notify(audio.sequence ? `${name} queued for the next bar` : `${name} loaded in Beat Lab`);
  } catch (error) {
    notify(message(error));
  }
}
export function readReviewedBlend(from: DeckID) {
  const to: DeckID = from === "A" ? "B" : "A";
  const reference = audio.channels[from], incoming = audio.channels[to];
  const outTrack = reference.track, inTrack = incoming.track;
  const outBuffer = reference.buffer, inBuffer = incoming.buffer;
  if (!outTrack || !inTrack || !outBuffer || !inBuffer || !reference.wave || !incoming.wave)
    return null;
  const outgoing = { track: outTrack, duration: outBuffer.duration, rms: reference.wave.rms,
    phraseBeats: audio.deckPhraseBeats(from), buffer: outBuffer };
  const arriving = { track: inTrack, duration: inBuffer.duration, rms: incoming.wave.rms,
    phraseBeats: audio.deckPhraseBeats(to), buffer: inBuffer };
  const position = reference.audiblePositionAt(audio.ctx.currentTime);
  const plan = compareBlend(
    outgoing, arriving, position,
    { rate: reference.currentRate, followBpm: reference.followBpm },
  );
  return plan && { plan, from, to, outTrack, inTrack, cross: audio.cross,
    outgoing, arriving, position, incomingLow: incoming.settings.low,
    suggestedBassCut: Math.max(0, Math.min(6, Math.floor(incoming.settings.low - bounds.low[0]))),
    keyLocks: { A: audio.channels.A.keyLock, B: audio.channels.B.keyLock },
    buffers: from === "A" ? { A: outBuffer, B: inBuffer } : { A: inBuffer, B: outBuffer } };
}
export type ReviewedBlend = NonNullable<ReturnType<typeof readReviewedBlend>>;

export function reviewedBlendProblem(draft: ReviewedBlend) {
  const out = audio.channels[draft.from], incoming = audio.channels[draft.to];
  if (out.track !== draft.outTrack || incoming.track !== draft.inTrack ||
      out.buffer !== draft.buffers[draft.from] || incoming.buffer !== draft.buffers[draft.to] ||
      out.followBpm !== draft.plan.clock.followBpm ||
      (out.followBpm === null && Math.abs(out.currentRate - draft.plan.clock.rate) > 0.0001) ||
      out.keyLock !== draft.keyLocks[draft.from] || incoming.keyLock !== draft.keyLocks[draft.to] ||
      audio.cross !== draft.cross)
    return "Deck settings changed. Refresh the blend plan.";
  const s = state();
  if (s.assist === "Manual" || s.transitioning || s.autoQueue || s.queueLoading)
    return "Approval needs assistance enabled and automatic progression off.";
  if (!out.playing || incoming.playing || out.loop || incoming.loop)
    return `Play Deck ${draft.from}, keep Deck ${draft.to} paused, and turn off deck loops to approve.`;
  if (audio.ctx.state !== "running") return "Resume audio before approving the blend.";
  const lead = out.audibleTimeAt(draft.plan.outAt) - audio.ctx.currentTime;
  if (lead < 0.15 + (incoming.keyLock ? incoming.keyLockDelay : 0))
    return "The entry point is too close or has passed. Refresh the blend plan.";
  return null;
}

export function approveReviewedBlend(draft: ReviewedBlend, bassCut = 0) {
  try {
    if (state().dialog !== "blend") return;
    const problem = reviewedBlendProblem(draft);
    if (problem) throw Error(problem);
    if (bassCut && audio.channels[draft.to].settings.low !== draft.incomingLow)
      throw Error("Incoming low EQ changed. Refresh the blend plan.");
    audio.scheduleReviewedBlend(draft.from, draft.plan, () => {
      reviewedBlendPending = false;
      patch({ transitioning: false });
      snapshot();
      notify(`Transition complete · Deck ${draft.to} is live`);
    }, bassCut);
    resetCoachAttempt();
    reviewedBlendPending = true;
    patch({ dialog: null, transitioning: true });
    notify(`Blend scheduled · Deck ${draft.to} will enter on the reviewed bar`);
  } catch (error) {
    notify(message(error));
  }
}

export async function applyTransition() {
  armQueue(null);
  const a = audio.channels.A,
    b = audio.channels.B;
  if (!a.track || !b.track || !a.playing || state().assist === "Manual")
    return notify("Play Deck A and enable assistance to start the blend.");
  const plan = transition(a.track, b.track, a.settings.rate);
  if (!plan) return notify("These tempos exceed the sync range.");
  resetCoachAttempt();
  cancelFade();
  if (audio.sync("B") && state().coachMode === "final") markEarWork("assisted");
  if (!b.playing) await audio.toggle("B");
  patch({ dialog: null, transitioning: true });
  const start = audio.ctx.currentTime,
    from = audio.cross;
  fade = setInterval(() => {
    const f = clamp((audio.ctx.currentTime - start) / plan.seconds, 0, 1);
    audio.mix(from + (1 - from) * f);
    refresh();
    if (f === 1) {
      cancelFade();
      snapshot();
      notify("Transition complete · Deck B is live");
    }
  }, 22);
}
export function setPattern(p: Pattern) {
  if (validPattern(p)) {
    audio.setPattern(p);
    refresh();
  }
}
export function restorePattern() {
  const p = readSaved<Pattern | null>("pattern", null);
  if (validPattern(p)) {
    audio.replacePattern(p);
    refresh();
    notify("Saved pattern loaded");
  } else notify("Save a pattern first");
}

export async function loadPatternMidi(file: File) {
  try {
    if (file.size > maxPatternMidiBytes) throw Error("MIDI files must be 1 MiB or smaller");
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (audio.sequence) throw Error("Stop the sequencer before loading a MIDI pattern");
    const { pattern, hits, skipped, merged } = importPatternMidi(bytes, audio.pattern.genre);
    audio.replacePattern(pattern);
    refresh();
    const details = [`${hits} imported`, skipped ? `${skipped} skipped` : "", merged ? `${merged} merged` : ""];
    notify(`MIDI pattern loaded · ${details.filter(Boolean).join(" · ")}`);
  } catch (e) {
    notify(message(e));
  }
}

export function downloadPatternMidi() {
  try {
    downloadMidi(exportPatternMidi(audio.pattern, audio.tempo), "smallkan-pattern.mid");
  } catch (e) {
    notify(message(e));
  }
}

function downloadMidi(bytes: Uint8Array<ArrayBuffer>, name: string) {
  downloadBlob(new Blob([bytes], { type: "audio/midi" }), name);
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const patternNameLimit = 48;
const patternLibraryLimit = 24;
const patternLibraryKey = "patternLibrary";
type SavedBeatPattern = { name: string; pattern: Pattern };

export function readPatternLibrary() {
  const saved = readSaved<unknown>(patternLibraryKey, []);
  const library = new Map<string, SavedBeatPattern>();
  if (Array.isArray(saved)) {
    for (const entry of saved.slice(0, patternLibraryLimit)) {
      if (
        typeof entry?.name !== "string" ||
        !entry.name.trim() ||
        entry.name !== entry.name.trim() ||
        entry.name.length > patternNameLimit ||
        !validPattern(entry.pattern)
      )
        continue;
      const key = entry.name.toLowerCase();
      if (!library.has(key))
        library.set(key, { name: entry.name, pattern: entry.pattern });
    }
  }
  return library;
}

export function editPatternLibrary(
  action: "add" | "update" | "delete",
  name: string,
) {
  const library = readPatternLibrary();
  name = name.trim();
  const key = name.toLowerCase();
  try {
    if (action === "add") {
      if (!name || name.length > patternNameLimit)
        throw Error("Enter a pattern name up to 48 characters");
      if (library.has(key)) throw Error("That pattern name is already saved");
      if (library.size >= patternLibraryLimit)
        throw Error("Pattern library is full (24 patterns)");
      library.set(key, { name, pattern: audio.pattern });
    } else {
      const entry = library.get(key);
      if (!entry) throw Error("That saved pattern is no longer available");
      if (action === "delete") library.delete(key);
      else library.set(key, { name: entry.name, pattern: audio.pattern });
    }
    save(patternLibraryKey, [...library.values()]);
    notify(
      action === "delete" ? "Named pattern deleted" : "Named pattern saved",
    );
    return true;
  } catch (e) {
    notify(message(e));
    return false;
  }
}

export function loadNamedPattern(key: string) {
  const entry = readPatternLibrary().get(key);
  if (!entry) return notify("That saved pattern is no longer available");
  audio.setPadRecording(false);
  audio.replacePattern(entry.pattern);
  refresh();
  notify("Named pattern loaded");
}

export function queueNamedPattern(key: string) {
  const entry = readPatternLibrary().get(key);
  if (!entry) return notify("That saved pattern is no longer available");
  try {
    audio.queuePattern(entry.name, entry.pattern);
    refresh();
  } catch (e) {
    notify(message(e));
  }
}

export function cancelNamedPatternSwitch() {
  try {
    audio.cancelPatternSwitch();
    refresh();
  } catch (e) {
    notify(message(e));
  }
}

export type PatternArrangementEntry = { id: string; key: string; bars: number };
export type PatternArrangementTrack = ArrangementTrackMix & {
  entries: PatternArrangementEntry[];
  automation: ArrangementAutomationPoint[];
  automationMode: ArrangementAutomationMode;
};
export type PatternArrangementDraft = { tracks: PatternArrangementTrack[]; loop: boolean };
type NamedArrangement = PatternArrangementDraft & { name: string };
const maxSavedArrangements = 24;

function arrangementEntries(saved: unknown) {
  if (!Array.isArray(saved)) return [];
  const entries = new Map<string, PatternArrangementEntry>();
  for (const item of saved.slice(0, maxArrangementPatterns)) {
    if (!item || typeof item !== "object") continue;
    const { id, key, bars } = item as Partial<PatternArrangementEntry>;
    if (typeof id === "string" && id.length > 0 && id.length <= 36 &&
        typeof key === "string" && key.length > 0 && key.length <= patternNameLimit * 2 &&
        typeof bars === "number" && Number.isInteger(bars) && bars >= 1 && bars <= maxArrangementBars)
      entries.set(id, { id, key, bars });
  }
  return [...entries.values()];
}

function arrangementDraft(saved: unknown): PatternArrangementDraft {
  const record = saved as { tracks?: unknown[]; entries?: unknown; loop?: boolean } | null;
  if (Array.isArray(record?.tracks) && record.tracks.length) {
    return {
      loop: record.loop === true,
      tracks: record.tracks.slice(0, maxArrangementTracks).map((raw) => {
        const track = raw as Partial<PatternArrangementTrack> | null;
        return {
          entries: arrangementEntries(track?.entries),
          automation: readArrangementAutomation(track?.automation, maxArrangementBars * maxArrangementPatterns),
          automationMode: readArrangementAutomationMode(track?.automationMode),
          ...normalizeArrangementTrackMix(track),
        };
      }),
    };
  }
  const entries = Array.isArray(saved) ? saved : record?.entries;
  return { tracks: [{ entries: arrangementEntries(entries), automation: [], automationMode: "step", ...normalizeArrangementTrackMix() }], loop: record?.loop === true };
}

export function readPatternArrangement(): PatternArrangementDraft {
  return arrangementDraft(readSaved<unknown>("patternArrangement", []));
}

export function savePatternArrangement(draft: PatternArrangementDraft) {
  try {
    save("patternArrangement", draft);
    return true;
  } catch (e) {
    notify(message(e));
    return false;
  }
}

export function readNamedArrangements() {
  const saved = readSaved<unknown>("namedArrangements", []);
  const arrangements = new Map<string, NamedArrangement>();
  if (!Array.isArray(saved)) return arrangements;
  for (const item of saved.slice(0, maxSavedArrangements)) {
    const name = item?.name;
    if (typeof name !== "string" || !name || name !== name.trim() || name.length > patternNameLimit)
      continue;
    const key = name.toLowerCase();
    if (!arrangements.has(key))
      arrangements.set(key, { name, ...arrangementDraft(item) });
  }
  return arrangements;
}

export function editNamedArrangement(action: "add" | "update" | "delete", name: string, draft: PatternArrangementDraft) {
  try {
    const library = readNamedArrangements();
    const label = name.trim();
    const key = label.toLowerCase();
    const existing = library.get(key);
    if (action === "add") {
      if (!label || label.length > patternNameLimit) throw Error("Enter an arrangement name up to 48 characters");
      if (existing) throw Error("That arrangement name is already saved");
      if (library.size >= maxSavedArrangements) throw Error("Arrangement library is full (24 arrangements)");
    } else if (!existing) throw Error("That saved arrangement is no longer available");
    if (action === "delete") library.delete(key);
    else library.set(key, { ...draft, name: existing?.name ?? label });
    save("namedArrangements", [...library.values()]);
    return true;
  } catch (e) {
    notify(message(e));
    return false;
  }
}

function resolveArrangementTracks(draft: PatternArrangementDraft) {
  const library = readPatternLibrary();
  return draft.tracks.map(({ entries, ...mix }) => ({
    ...mix,
    entries: entries.map(({ key, bars }) => {
      const entry = library.get(key);
      if (!entry) throw Error("This arrangement refers to a missing pattern");
      return { ...entry, bars };
    }),
  }));
}

export function downloadArrangementMidi(draft: PatternArrangementDraft, name = "smallkan-arrangement") {
  try {
    const filename = name.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "");
    downloadMidi(exportArrangementMidi(resolveArrangementTracks(draft), audio.tempo), `${filename || "smallkan-arrangement"}.mid`);
  } catch (e) {
    notify(message(e));
  }
}

export async function playPatternArrangement(draft: PatternArrangementDraft, name = "Arrangement", savedKey?: string) {
  try {
    await audio.playArrangementTracks(resolveArrangementTracks(draft), name, draft.loop, savedKey);
    refresh();
  } catch (e) {
    notify(message(e));
  }
}
export function launchPerformanceScene(key: string) {
  const scene = readNamedArrangements().get(key);
  if (!scene) return notify("That saved scene is no longer available");
  void playPatternArrangement(scene, scene.name, key);
}

export function changeArrangementTrackMix<K extends keyof ArrangementTrackMix>(index: number, control: K, value: ArrangementTrackMix[K]) {
  audio.setArrangementTrackMix(index, control, value);
  refresh();
}

export function saveLiveArrangementMix(draft: PatternArrangementDraft) {
  const key = audio.arrangementSavedKey;
  const saved = key === undefined ? undefined : readNamedArrangements().get(key);
  const base = saved ?? draft;
  const live = audio.arrangementMixer;
  if (!audio.arrangementName || (key !== undefined && !saved) || live.length !== base.tracks.length) {
    notify("The playing arrangement no longer matches its saved tracks");
    return;
  }
  const next = {
    ...base,
    tracks: base.tracks.map((track, index) => ({ ...track, volume: live[index].volume, pan: live[index].pan })),
  };
  const success = saved ? editNamedArrangement("update", saved.name, next) : savePatternArrangement(next);
  if (!success) return;
  notify("Track volume and pan saved");
  return { draft: saved ? draft : next, saved: readNamedArrangements() };
}

export function stopPatternArrangement() {
  if (audio.arrangementPosition !== null) {
    audio.stopSequence();
    refresh();
  }
}

export async function retryTrack(t: Track) {
  try {
    await retryAnalysis(t, audio.ctx, upsert);
  } catch (e) {
    notify(message(e));
  }
}

export async function cancelTrackAnalysis(t: Track) {
  try {
    await cancelAnalysis(t.id, upsert);
  } catch (e) {
    notify(message(e));
  }
}

export async function changePreparation(action: PreparationAction) {
  try {
    const saved = await mutatePreparation(action);
    patch({ preparation: saved.data, prepReady: true });
    return true;
  } catch (e) {
    try {
      patch({ preparation: (await readPreparation()).data });
    } catch {
      /* Existing mixer state stays usable. */
    }
    notify(message(e));
    return false;
  }
}
export async function loadNext(id: DeckID) {
  armQueue(null);
  if (state().queueLoading) return;
  const item = state().preparation.queue[0];
  if (!item) {
    notify("Queue is empty");
    return;
  }
  const track = state().tracks.find((t) => t.id === item.trackId);
  if (!track) {
    notify(
      "Queued track is unavailable. Remove it or restore the library entry.",
    );
    return;
  }
  patch({ queueLoading: id });
  try {
    if (await loadDeck(id, track))
      await changePreparation({ type: "dequeue", id: item.id });
  } finally {
    patch({ queueLoading: null });
  }
}
