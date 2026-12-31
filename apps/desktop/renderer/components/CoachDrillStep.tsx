import { timeAtBeat } from "../../../../packages/audio-engine/grid";
import { timeLabel } from "../../../../packages/music-library/types";
import type {
  DrillRun,
  MatchSample,
  PhraseTarget,
} from "../../../../packages/intelligence/coach-drills";
import {
  armCoachHandoff,
  audio,
  checkCoachBeatmatch,
  command,
  setLevel,
  useStudio,
} from "../studio";

function PhraseMarker({
  target,
  beat,
  start,
}: {
  target: PhraseTarget;
  beat: number;
  start?: number;
}) {
  const track = audio.channels.A.track;
  const remaining = target.beat - beat;
  return (
    <small>
      {target.estimated
        ? "Estimated phrase marker"
        : "16-beat practice grid marker"}{" "}
      · {track && timeLabel(timeAtBeat(track, target.beat))} ·{" "}
      {start !== undefined
        ? `${Math.max(0, Math.floor(beat - start))} beats into the fade`
        : remaining < -1
          ? "Marker passed"
          : `${Math.max(0, Math.ceil(remaining))} beats away`}
    </small>
  );
}

export function CoachDrillStep({
  drill,
  match,
}: {
  drill: DrillRun;
  match: MatchSample;
}) {
  const level = useStudio((s) => s.level);
  const attempt = useStudio((s) => s.coachAttempt);
  const ear =
    drill.id === "beatmatch"
      ? drill
      : drill.id === "final" && !drill.beatmatch
        ? drill.ear
        : null;
  if (ear) {
    const remaining = ear.start
      ? Math.max(0, Math.ceil(4 - (match.beat - ear.start.beat)))
      : 0;
    return (
      <>
        {drill.id === "final" && <b>1 of 2 · Beatmatch by ear</b>}
        <p>
          Bring the fader toward the center at practice volume. Adjust Deck B’s
          tempo until the kicks stop drifting, then cue it so the kicks land
          together.
        </p>
        {ear.assisted || audio.channels.B.followBpm !== null ? (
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
            {ear.start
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
    return (
      <>
        <p>
          Match the decks, then start moving the fader from A at the marked
          downbeat. Leave at least four beats before you finish at B.
        </p>
        {target && (
          <PhraseMarker
            target={target}
            beat={match.beat}
            start={attempt?.startBeat}
          />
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
  if (drill.id === "final") {
    const handoff = drill.handoff;
    return (
      <>
        <b>2 of 2 · Mix on the phrase and swap the bass</b>
        {drill.beatmatch && (
          <small>
            {drill.beatmatch.feedback[1]} You can finish the mix to get feedback
            on all three skills.
          </small>
        )}
        <p>
          Open the fader at the marker and give the fade at least four beats.
          Cut Deck B’s lows by at least 4 dB before halfway. Then lower Deck A’s
          lows by at least 4 dB and restore B’s before you finish the fade.
        </p>
        {handoff && (
          <>
            <PhraseMarker
              target={handoff.target}
              beat={match.beat}
              start={attempt?.startBeat}
            />
            <small>
              Starting lows · A {handoff.evidence.outBase.toFixed(0)} dB · B{" "}
              {handoff.evidence.inBase.toFixed(0)} dB
            </small>
            <small>
              {handoff.evidence.bassSwap
                ? "Bass handoff observed. Finish the fade to B."
                : handoff.evidence.incomingTrim
                  ? "Incoming bass cut observed. Swap the bass in the second half."
                  : "Waiting for the incoming bass cut."}
            </small>
          </>
        )}
        {!attempt && (
          <div className="recommend-actions">
            <button onClick={armCoachHandoff}>
              {handoff
                ? "Reset marker and EQ baseline"
                : "Set phrase target and capture EQ"}
            </button>
          </div>
        )}
      </>
    );
  }
  if (drill.id !== "eq") return null;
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
