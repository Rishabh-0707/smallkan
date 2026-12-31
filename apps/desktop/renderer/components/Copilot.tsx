import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { tempoAt } from "../../../../packages/audio-engine/grid";
import { crossGains } from "../../../../packages/audio-engine/math";
import {
  suggestEntryWindows,
  type EntryWindow,
} from "../../../../packages/intelligence/entry-windows";
import {
  mixGoals,
  recommendBeat,
  recommendTracks,
  type MixGoal,
} from "../../../../packages/intelligence/live-guide";
import {
  timeLabel,
  type DeckID,
} from "../../../../packages/music-library/types";
import {
  applyCopilotBeat,
  audio,
  canApplyCopilotBeat,
  canStageCopilotTrack,
  changePreparation,
  lessons,
  notify,
  patch,
  save,
  stageCopilotTrack,
  useStudio,
} from "../studio";
import { Art } from "./Deck";
import { MixCoach } from "./MixCoach";

const tempoAdjustment = new Intl.NumberFormat(undefined, {
  style: "percent",
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

function activeDeck(): DeckID {
  const { A, B } = audio.channels;
  if (A.playing !== B.playing) return A.playing ? "A" : "B";
  if (!A.track) return "B";
  if (!B.track) return "A";
  const [a, b] = crossGains(audio.cross);
  return b * B.settings.volume > a * A.settings.volume ? "B" : "A";
}

function EntryCue({
  label,
  cue,
  playheadBeat,
}: {
  label: string;
  cue: EntryWindow | null;
  playheadBeat: number;
}) {
  const tenth = cue ? Math.floor(cue.at * 10) : 0;
  return (
    <div className="copilot-cue" role="group" aria-label={label}>
      <b>{label}</b>
      {cue ? (
        <>
          <span>
            Bar {cue.beat / 4 + 1} · {timeLabel(tenth / 10)}.{tenth % 10} · in{" "}
            {Math.ceil(cue.beat - playheadBeat)} beats
          </span>
          <small>
            {cue.phrase && "Detected phrase change. "}
            {Math.abs(cue.levelChangeDb) >= 3
              ? `Source level ${cue.levelChangeDb < 0 ? "drops" : "rises"} about ${Math.round(Math.abs(cue.levelChangeDb))} dB. `
              : ""}
            {cue.quieter && "Quieter than nearby bars."}
          </small>
        </>
      ) : (
        <small>No clear cue in the next eight bars.</small>
      )}
    </div>
  );
}

export function Copilot() {
  const s = useStudio();
  const [reference, setReference] = useState<DeckID | "auto">("auto");
  const [goal, setGoal] = useState<MixGoal>("hold");
  const [selected, setSelected] = useState("");
  const [ignored, setIgnored] = useState<string[]>([]);
  const [vote, setVote] = useState("");
  const [staging, setStaging] = useState(false);
  const [, update] = useState(0);
  const fromId = reference === "auto" ? activeDeck() : reference;
  const toId = fromId === "A" ? "B" : "A";
  const from = audio.channels[fromId];
  const to = audio.channels[toId];
  const track = from.track;
  const sourceTempo = track ? tempoAt(track, from.at) : null;
  const bpm =
    sourceTempo === null
      ? null
      : Math.round(sourceTempo * from.currentRate * 10) / 10;
  const observeClock =
    s.assist !== "Manual" && (!!audio.queuedPatternName || from.playing);
  useEffect(() => {
    if (!observeClock) return;
    const timer = setInterval(() => update((value) => value + 1), 500);
    return () => clearInterval(timer);
  }, [observeClock]);

  const timing =
    from.playing &&
    !from.loop &&
    track?.bpm &&
    track.firstBeat !== null &&
    from.wave &&
    from.buffer
      ? suggestEntryWindows(
          track,
          from.buffer.duration,
          from.wave.rms,
          audio.deckPhraseBeats(fromId),
          from.audiblePositionAt(audio.ctx.currentTime),
          goal,
        )
      : null;
  const playingTrackId = to.playing ? to.track?.id : undefined;
  const choices = useMemo(() => {
    if (!track) return [];
    const recent = new Set(
      s.preparation.recent.slice(0, 5).map(({ trackId }) => trackId),
    );
    return recommendTracks(track, bpm, s.tracks, goal, recent)
      .filter(
        ({ track: candidate }) =>
          candidate.id !== playingTrackId &&
          !ignored.includes(track.id + ":" + candidate.id),
      )
      .slice(0, 3);
  }, [
    track,
    bpm,
    s.tracks,
    s.preparation.recent,
    goal,
    playingTrackId,
    ignored,
  ]);
  const result =
    choices.find(({ track }) => track.id === selected) ?? choices[0];
  const beat = useMemo(
    () => recommendBeat(track?.genre ?? "", goal),
    [track?.genre, goal],
  );
  const readyOnDeck = !!result && result.track.id === to.track?.id;
  const queued =
    !!result &&
    s.preparation.queue.some(({ trackId }) => trackId === result.track.id);
  const feedback = (like: boolean) => {
    if (!track || !result) return;
    const key = track.id + ":" + result.track.id;
    save("feedback." + track.id + "." + result.track.id, {
      accepted: like,
      at: Date.now(),
    });
    setVote(like ? key : "");
    if (!like) setIgnored((previous) => [...previous, key]);
    notify(like ? "Feedback saved locally" : "Showing a different suggestion");
  };
  return (
    <aside className="panel copilot" aria-labelledby="copilot-heading">
      <div className="section-head">
        <h2 id="copilot-heading">
          <Sparkles className="purple" /> AI Copilot
        </h2>
        <span className="local-tag">
          <i /> Local
        </span>
      </div>
      {s.assist === "Manual" ? (
        <div className="copilot-content">
          <p>Choose Learning or Assisted in settings to see suggestions.</p>
        </div>
      ) : (
        <div className="copilot-content">
          <MixCoach />
          <label className="copilot-field">
            Set direction
            <select
              value={goal}
              onChange={(event) => {
                setGoal(event.target.value as MixGoal);
                setSelected("");
              }}
            >
              {Object.entries(mixGoals).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="copilot-field">
            Mix from
            <select
              value={reference}
              onChange={(event) => {
                setReference(event.target.value as DeckID | "auto");
                setSelected("");
              }}
            >
              <option value="auto">Auto · Deck {fromId}</option>
              <option value="A" disabled={!audio.channels.A.track}>
                Deck A
              </option>
              <option value="B" disabled={!audio.channels.B.track}>
                Deck B
              </option>
            </select>
          </label>
          {track && (
            <small className="copilot-reference">
              {track.title}
              {bpm === null ? "" : ` · ${bpm} BPM`}
            </small>
          )}
          <section className="copilot-section" aria-label="Entry timing">
            <h3>Entry timing</h3>
            {timing ? (
              <>
                <EntryCue
                  label="Next track entry"
                  cue={timing.nextTrack}
                  playheadBeat={timing.playheadBeat}
                />
                <EntryCue
                  label="Beat layer entry"
                  cue={timing.beatLayer}
                  playheadBeat={timing.playheadBeat}
                />
              </>
            ) : (
              <p>
                {!from.playing
                  ? `Play Deck ${fromId} for live timing cues.`
                  : from.loop
                    ? "Turn off the deck loop to see upcoming entry cues."
                    : "Set a BPM and first downbeat to see entry cues."}
              </p>
            )}
            <div className="recommend-actions">
              <button
                disabled={!track || !to.track || track.id === to.track.id}
                onClick={() => patch({ dialog: "blend", blendFrom: fromId })}
              >
                Review blend with Deck {toId}
              </button>
            </div>
          </section>
          <section className="copilot-section" aria-label="Next track">
            <h3>Next track</h3>
            {result ? (
              <>
                <select
                  className="copilot-choice"
                  aria-label="Next-track recommendation"
                  value={result.track.id}
                  onChange={(event) => setSelected(event.target.value)}
                >
                  {choices.map(({ track }) => (
                    <option key={track.id} value={track.id}>
                      {track.title} · {track.artist}
                    </option>
                  ))}
                </select>
                <div className="candidate">
                  <Art src={result.track.art} size={39} />
                  <div>
                    <b>{result.track.title}</b>
                    <small>
                      {result.track.bpm
                        ? `${result.track.bpm} BPM`
                        : "Tempo unknown"}{" "}
                      · {result.track.key ?? "Key unknown"}
                    </small>
                  </div>
                </div>
                <p>
                  {result.rate === null
                    ? "Tempo match unknown."
                    : result.inRange
                      ? `${tempoAdjustment.format(result.rate - 1)} to match Deck ${fromId}${result.track.tempoChanges?.length ? " using the starting BPM" : ""}.`
                      : "Tempo match exceeds the deck’s ±25% range."}{" "}
                  {result.key === null
                    ? "Key fit unknown."
                    : result.key === 1
                      ? "Shared tonal family."
                      : result.key > 0.8
                        ? "Neighbouring keys."
                        : "Different tonal families."}
                  {result.playedRecently && " Played recently."}
                </p>
                <div className="recommend-actions">
                  <button
                    disabled={
                      staging || readyOnDeck || !canStageCopilotTrack(toId)
                    }
                    onClick={async () => {
                      setStaging(true);
                      try {
                        await stageCopilotTrack(toId, result.track);
                      } finally {
                        setStaging(false);
                      }
                    }}
                  >
                    {readyOnDeck
                      ? `Ready on Deck ${toId}`
                      : staging
                        ? "Loading…"
                        : `Load to Deck ${toId}`}
                  </button>
                  <button
                    disabled={!s.prepReady || queued}
                    onClick={() =>
                      void changePreparation({
                        type: "enqueue",
                        item: {
                          id: crypto.randomUUID(),
                          trackId: result.track.id,
                        },
                      })
                    }
                  >
                    {queued ? "Queued" : "Add to queue"}
                  </button>
                  <span>
                    <button
                      title="Helpful suggestion"
                      className={`icon plain ${vote === track?.id + ":" + result.track.id ? "liked" : ""}`}
                      onClick={() => feedback(true)}
                    >
                      <ThumbsUp size={13} />
                    </button>
                    <button
                      title="Skip this suggestion"
                      className="icon plain"
                      onClick={() => feedback(false)}
                    >
                      <ThumbsDown size={13} />
                    </button>
                  </span>
                </div>
                {!readyOnDeck && !canStageCopilotTrack(toId) && (
                  <small>
                    Use the queue while both decks or automatic progression are
                    active.
                  </small>
                )}
              </>
            ) : (
              <p>
                {track
                  ? "No other picks match the available tempo or key data. Import more tracks or add BPM and key in the library."
                  : "Load a deck to get next-track picks."}
              </p>
            )}
          </section>
          <section className="copilot-section" aria-label="Beat suggestion">
            <h3>Beat suggestion</h3>
            <b>{beat.pattern.genre} percussion</b>
            <p>{beat.description}</p>
            {from.playing &&
              bpm !== null &&
              Math.abs(bpm - audio.tempo) > 2 && (
                <small>
                  Beat Lab follows master tempo ({audio.tempo} BPM). Match it to
                  the deck before layering.
                </small>
              )}
            <div className="recommend-actions">
              <button
                disabled={!canApplyCopilotBeat()}
                onClick={() =>
                  applyCopilotBeat(
                    beat.pattern.genre + " percussion",
                    beat.pattern,
                  )
                }
              >
                {audio.sequence ? "Queue beat for next bar" : "Load beat"}
              </button>
              <button onClick={() => patch({ view: "Beat Lab" })}>
                Open Beat Lab
              </button>
            </div>
            {!canApplyCopilotBeat() && (
              <small>
                {audio.queuedPatternName
                  ? `Queued: ${audio.queuedPatternName}`
                  : "Available after recording or the arrangement stops."}
              </small>
            )}
          </section>
          {s.learning && s.lesson < lessons.length && (
            <div className="guide-card">
              <BookOpen size={17} />
              <strong>Current exercise</strong>
              <p>{lessons[s.lesson][1]}</p>
              <button onClick={() => patch({ view: "DJ Academy" })}>
                View lesson <ChevronRight size={13} />
              </button>
            </div>
          )}
          <small className="rule-note">
            Set direction uses tempo as a pace guide. Use your own read of the
            room.
          </small>
        </div>
      )}
    </aside>
  );
}
