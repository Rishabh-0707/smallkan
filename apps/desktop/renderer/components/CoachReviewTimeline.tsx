import { useEffect, useState } from "react";
import {
  coachPhaseLimit,
  peakCoachDrift,
  type CoachTimeline,
} from "../../../../packages/intelligence/coach-timeline";
import {
  coachReplayBlocked,
  playCoachReplay,
  stopCoachReplay,
  useStudio,
} from "../studio";

export function CoachReviewTimeline({
  timeline,
  live = false,
}: {
  timeline: CoachTimeline;
  live?: boolean;
}) {
  const { coachReplay: replay, coachReplayPlaying } = useStudio();
  const [selectedBeat, selectBeat] = useState(0);
  useEffect(() => {
    if (live) return stopCoachReplay;
  }, [live]);
  const { openingBeat, duration, marker, bassSwap, points } = timeline;
  const peak = peakCoachDrift(points);
  const from = Math.min(0, marker);
  const to = Math.max(duration, marker, from + 1);
  const position = (beat: number) => `${((beat - from) / (to - from)) * 100}%`;
  const replayReady =
    live && replay && typeof replay === "object" ? replay : null;
  const canSelect = !!replayReady?.endBeat;
  const blocked = coachReplayBlocked();
  const selection = Math.min(selectedBeat, replayReady?.endBeat ?? 0);
  const markers = [
    { label: "Target downbeat", beat: marker, type: "target" },
    { label: "Fader opened", beat: 0, type: "fader" },
    ...(bassSwap === null
      ? []
      : [{ label: "Bass swapped", beat: bassSwap, type: "bass" }]),
  ];
  return (
    <section className="coach-timeline" aria-label="Mix review timeline">
      <b>Mix review timeline</b>
      <small>
        Bars show how far apart the kicks were. Red marks a gap over 0.15 beats.
      </small>
      <div
        className={`coach-timeline-plot${canSelect && !blocked ? " can-replay" : ""}`}
        aria-hidden="true"
        onClick={
          canSelect && !blocked
            ? (event) => {
                const bounds = event.currentTarget.getBoundingClientRect();
                if (!bounds.width) return;
                const beat =
                  from +
                  ((event.clientX - bounds.left) / bounds.width) * (to - from);
                if (beat < 0 || beat > replayReady.endBeat) return;
                selectBeat(beat);
                void playCoachReplay(beat, coachReplayPlaying === "loop");
              }
            : undefined
        }
      >
        {canSelect && (
          <div
            className="coach-replay-coverage"
            style={{
              left: position(0),
              right: `calc(100% - ${position(replayReady.endBeat)})`,
            }}
          />
        )}
        {points.map(({ beat, gap }, index) => (
          <i
            key={index}
            className={gap > coachPhaseLimit ? "drift" : "aligned"}
            style={{
              left: position(beat),
              height: `${Math.max(3, gap * 200)}%`,
            }}
            title={`+${beat.toFixed(1)} beats · ${gap.toFixed(2)} beats apart`}
          />
        ))}
        {markers.map(({ type, beat }) => (
          <span key={type} className={type} style={{ left: position(beat) }} />
        ))}
        {canSelect && (
          <span
            className="coach-replay-cursor"
            style={{ left: position(selection) }}
          />
        )}
      </div>
      <ul className="coach-feedback">
        {markers.map(({ label, beat, type }) => (
          <li key={type} className={`coach-marker ${type}`}>
            {label} ·{" "}
            {type === "fader"
              ? `Deck A beat ${(openingBeat + 1).toFixed(1)}`
              : `${beat > 0 ? "+" : ""}${beat.toFixed(1)} beats from fader opening`}
          </li>
        ))}
        {bassSwap === null && (
          <li>Bass swap wasn’t detected during the fade.</li>
        )}
        <li>
          Peak drift · {peak.gap.toFixed(2)} beats apart at +
          {peak.beat.toFixed(1)} beats.
          {peak.gap > coachPhaseLimit
            ? " Listen for doubled kicks here."
            : " Sampled kicks stayed within 0.15 beats."}
        </li>
      </ul>
      {live && replay === "preparing" && (
        <small role="status">Preparing mix replay…</small>
      )}
      {live && replay === "unavailable" && (
        <small>Replay is unavailable for this fade.</small>
      )}
      {replayReady && (
        <>
          <small>
            {blocked
              ? "Pause the decks and stop the sequencer or metronome to listen."
              : canSelect
                ? "Click the shaded part to replay it, or select a beat below."
                : "Replay is available while this review is open."}
          </small>
          {canSelect && (
            <label className="coach-replay-selection">
              <small>Replay position · +{selection.toFixed(1)} beats</small>
              <input
                type="range"
                aria-label="Timeline replay position"
                min={0}
                max={replayReady.endBeat}
                step={Math.min(0.1, replayReady.endBeat)}
                value={selection}
                onChange={(event) => selectBeat(Number(event.target.value))}
              />
            </label>
          )}
          <div className="recommend-actions">
            {canSelect && (
              <>
                <button
                  disabled={blocked}
                  onClick={() => void playCoachReplay(selection)}
                >
                  Replay selection
                </button>
                <button
                  disabled={blocked}
                  onClick={() => void playCoachReplay(selection, true)}
                >
                  Loop selection
                </button>
              </>
            )}
            {replayReady.drift && (
              <button
                disabled={blocked}
                onClick={() => void playCoachReplay("drift")}
              >
                {peak.gap > coachPhaseLimit
                  ? "Replay beat drift"
                  : "Replay beat alignment"}
              </button>
            )}
            {replayReady.bass && (
              <button
                disabled={blocked}
                onClick={() => void playCoachReplay("bass")}
              >
                Replay bass handoff
              </button>
            )}
            {coachReplayPlaying && (
              <button onClick={stopCoachReplay}>Stop replay</button>
            )}
          </div>
          {coachReplayPlaying === "loop" && (
            <small role="status">Looping review excerpt</small>
          )}
        </>
      )}
    </section>
  );
}
