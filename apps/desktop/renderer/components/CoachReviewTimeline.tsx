import { useEffect, useRef, useState, type PointerEvent } from "react";
import { CoachSavedLoops } from "./CoachSavedLoops";
import {
  coachPhaseLimit,
  peakCoachDrift,
  type CoachTimeline,
  type CoachLoopRange,
} from "../../../../packages/intelligence/coach-timeline";
import {
  coachReplayBlocked,
  playCoachReplay,
  stopCoachReplay,
  updateCoachReplayLoop,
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
  const [loopRange, setLoopRange] = useState<CoachLoopRange | null>(null);
  const drag = useRef<{
    id: number;
    beat: number;
    x: number;
    edge: "start" | "end" | null;
    moved: boolean;
  } | null>(null);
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
  const endBeat = replayReady?.endBeat ?? 0;
  const minRange = Math.min(0.25, endBeat);

  function applyRange(range: CoachLoopRange) {
    setLoopRange(range);
    updateCoachReplayLoop(range);
  }

  function updateEdge(edge: "start" | "end", beat: number) {
    if (!loopRange) return;
    applyRange(
      edge === "start"
        ? { ...loopRange, start: Math.min(beat, loopRange.end - minRange) }
        : { ...loopRange, end: Math.max(beat, loopRange.start + minRange) },
    );
  }

  function beatAtPointer(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return bounds.width
      ? from + ((event.clientX - bounds.left) / bounds.width) * (to - from)
      : -1;
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!canSelect || blocked || !event.isPrimary || event.button !== 0) return;
    const rawBeat = beatAtPointer(event);
    const edge = (event.target as HTMLElement).dataset.loopEdge;
    if (!edge && (rawBeat < 0 || rawBeat > endBeat)) return;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      beat: Math.min(endBeat, Math.max(0, rawBeat)),
      edge: edge === "start" || edge === "end" ? edge : null,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || event.pointerId !== gesture.id || blocked) return;
    if (Math.abs(event.clientX - gesture.x) < 3 && !gesture.moved) return;
    gesture.moved = true;
    const beat = Math.min(endBeat, Math.max(0, beatAtPointer(event)));
    if (gesture.edge) updateEdge(gesture.edge, beat);
    else if (Math.abs(gesture.beat - beat) >= minRange) {
      applyRange({
        start: Math.min(gesture.beat, beat),
        end: Math.max(gesture.beat, beat),
      });
    }
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || event.pointerId !== gesture.id) return;
    moveDrag(event);
    drag.current = null;
    if (gesture.edge || gesture.moved || blocked) return;
    setLoopRange(null);
    selectBeat(gesture.beat);
    void playCoachReplay(gesture.beat, coachReplayPlaying === "loop");
  }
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
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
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
        {canSelect && !loopRange && (
          <span
            className="coach-replay-cursor"
            style={{ left: position(selection) }}
          />
        )}
        {loopRange && (
          <>
            <div
              className="coach-loop-range"
              style={{
                left: position(loopRange.start),
                right: `calc(100% - ${position(loopRange.end)})`,
              }}
            />
            <span
              className="coach-loop-handle"
              data-loop-edge="start"
              style={{ left: position(loopRange.start) }}
            />
            <span
              className="coach-loop-handle"
              data-loop-edge="end"
              style={{ left: position(loopRange.end) }}
            />
          </>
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
                ? "Click to replay, or drag in the shaded area to select a loop."
                : "Replay is available while this review is open."}
          </small>
          {canSelect && !loopRange && (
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
          {loopRange && (
            <div className="coach-loop-controls">
              {(["start", "end"] as const).map((edge) => (
                <label key={edge} className="coach-replay-selection">
                  <small>
                    Loop {edge} · +{loopRange[edge].toFixed(2)} beats
                  </small>
                  <input
                    type="range"
                    aria-label={`Loop ${edge}`}
                    value={loopRange[edge]}
                    min={edge === "start" ? 0 : loopRange.start + minRange}
                    max={edge === "start" ? loopRange.end - minRange : endBeat}
                    step="any"
                    onChange={(event) =>
                      updateEdge(edge, Number(event.target.value))
                    }
                  />
                </label>
              ))}
            </div>
          )}
          <div className="recommend-actions">
            {canSelect && (
              <>
                <button
                  disabled={blocked}
                  onClick={() => void playCoachReplay(loopRange ?? selection)}
                >
                  Replay selection
                </button>
                <button
                  disabled={blocked}
                  onClick={() =>
                    void playCoachReplay(loopRange ?? selection, true)
                  }
                >
                  Loop selection
                </button>
                <button
                  disabled={blocked}
                  onClick={() => {
                    if (loopRange) {
                      stopCoachReplay();
                      setLoopRange(null);
                    } else
                      applyRange({
                        start: Math.min(
                          Math.max(0, selection - 1),
                          endBeat - minRange,
                        ),
                        end: Math.min(endBeat, selection + 1),
                      });
                  }}
                >
                  {loopRange ? "Clear loop range" : "Set loop range"}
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
          <CoachSavedLoops inReview range={loopRange} />
        </>
      )}
    </section>
  );
}
