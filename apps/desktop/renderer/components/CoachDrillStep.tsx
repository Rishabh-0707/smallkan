import { timeAtBeat } from "../../../../packages/audio-engine/grid";
import { timeLabel } from "../../../../packages/music-library/types";
import type {
  DrillRun,
  MatchSample,
} from "../../../../packages/intelligence/coach-drills";
import {
  armCoachHandoff,
  audio,
  checkCoachBeatmatch,
  command,
  setLevel,
  useStudio,
} from "../studio";

export function CoachDrillStep({
  drill,
  match,
}: {
  drill: DrillRun;
  match: MatchSample;
}) {
  const level = useStudio((s) => s.level);
  const attempt = useStudio((s) => s.coachAttempt);
  if (drill.id === "beatmatch") {
    const remaining = drill.start
      ? Math.max(0, Math.ceil(4 - (match.beat - drill.start.beat)))
      : 0;
    return (
      <>
        <p>
          Bring the fader toward the center at practice volume. Adjust Deck B’s
          tempo until the kicks stop drifting, then cue it so the kicks land
          together.
        </p>
        {drill.assisted || audio.channels.B.followBpm !== null ? (
          <small>
            Sync or Follow master affects this attempt. Switch off Deck B’s
            Follow master and retry for a by-ear pass.
          </small>
        ) : (
          <small>
            Listen for four beats between checks. Your timing results appear
            after both checks.
          </small>
        )}
        <div className="recommend-actions">
          {level === "Basic" && (
            <button onClick={() => setLevel("Intermediate")}>
              Show tempo controls
            </button>
          )}
          {audio.cross < 0.25 || audio.cross > 0.75 ? (
            <button onClick={() => void command({ type: "cross", value: 0.5 })}>
              Hear both decks
            </button>
          ) : null}
          <button disabled={remaining > 0} onClick={checkCoachBeatmatch}>
            {drill.start
              ? remaining
                ? `Listen for ${remaining} more beats`
                : "Review beatmatch"
              : "Start four-beat check"}
          </button>
        </div>
      </>
    );
  }
  if (drill.id === "phrase") {
    const target = drill.target;
    const remaining = target ? target.beat - match.beat : null;
    const timestamp =
      target && audio.channels.A.track
        ? timeLabel(timeAtBeat(audio.channels.A.track, target.beat))
        : null;
    return (
      <>
        <p>
          Match the decks, then start moving the fader from A at the marked
          downbeat. Leave at least four beats before you finish at B.
        </p>
        {target && (
          <small>
            {target.estimated
              ? "Estimated phrase marker"
              : "16-beat practice grid marker"}{" "}
            · {timestamp} ·{" "}
            {attempt
              ? `${Math.max(0, Math.floor(match.beat - attempt.startBeat))} beats into the fade`
              : remaining !== null && remaining < -1
                ? "Marker passed"
                : `${Math.max(0, Math.ceil(remaining ?? 0))} beats away`}
          </small>
        )}
        <div className="recommend-actions">
          {!attempt && (
            <button onClick={() => void command({ type: "sync", id: "B" })}>
              Match Deck B to A
            </button>
          )}
          <button disabled={!!attempt} onClick={armCoachHandoff}>
            {target ? "Choose another marker" : "Set phrase target"}
          </button>
        </div>
      </>
    );
  }
  const setup = drill.evidence;
  return (
    <>
      <p>
        Match the decks and capture your starting EQ. Cut Deck B’s lows by at
        least 4 dB before the midpoint. In the second half, lower Deck A by at
        least 4 dB and restore Deck B’s lows while both decks are audible.
      </p>
      {setup && (
        <ul className="coach-feedback">
          <li>
            Starting lows: A {setup.outBase.toFixed(0)} dB · B{" "}
            {setup.inBase.toFixed(0)} dB
          </li>
          <li>
            {setup.incomingTrim
              ? "Incoming bass cut observed."
              : "Waiting for the incoming bass cut."}
          </li>
          <li>
            {setup.bassSwap
              ? "Bass handoff observed. Finish the fade to B."
              : "Restore B’s lows after reducing A’s."}
          </li>
          {attempt && (
            <li>
              {Math.max(0, Math.floor(match.beat - attempt.startBeat))} beats
              into the fade
            </li>
          )}
        </ul>
      )}
      <div className="recommend-actions">
        {!attempt && (
          <button onClick={() => void command({ type: "sync", id: "B" })}>
            Match Deck B to A
          </button>
        )}
        <button disabled={!!attempt} onClick={armCoachHandoff}>
          {setup ? "Capture starting EQ again" : "Capture starting EQ"}
        </button>
      </div>
    </>
  );
}
