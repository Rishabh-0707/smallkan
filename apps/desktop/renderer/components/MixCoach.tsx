import { useState, type ReactNode } from "react";
import {
  coachPath,
  finalHistoryLimit,
  recommendFinalDrill,
} from "../../../../packages/intelligence/coach-drills";
import { CoachDrillStep } from "./CoachDrillStep";
import { CoachReviewTimeline } from "./CoachReviewTimeline";
import { CoachSavedLoops } from "./CoachSavedLoops";
import {
  audio,
  canStageCopilotTrack,
  coachMatch,
  command,
  patch,
  setCoachMode,
  setLevel,
  stageCopilotTrack,
  useStudio,
} from "../studio";

const allowedBpmGap = 0.6;
const allowedPhaseGap = 0.15;
const scoreDate = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export function MixCoach() {
  const [panel, setPanel] = useState("Practice");
  const s = useStudio();
  const [loading, setLoading] = useState(false);
  const { A, B } = audio.channels;
  const guided = s.coachMode === "guided";
  const activeDrill = coachPath.find(({ id }) => id === s.coachMode);
  const final = s.coachDrill?.id === "final" ? s.coachDrill : null;
  const result = s.coachResult;
  const history = s.coachProgress.final.history;
  const showScores =
    (!s.coachMode && panel === "Scores") || (final && s.coachReport);
  const recommendation =
    showScores || (!s.coachMode && panel === "Practice")
      ? recommendFinalDrill(history)
      : null;
  const match = s.coachMode ? coachMatch() : null;
  const matched =
    match && match.bpmGap <= allowedBpmGap && match.phaseGap <= allowedPhaseGap;

  async function loadPracticePair() {
    const first = s.tracks.find((track) => track.id === "practice-0");
    const next = s.tracks.find((track) => track.id === "practice-1");
    if (
      !first ||
      !next ||
      !canStageCopilotTrack("A") ||
      !canStageCopilotTrack("B")
    )
      return;
    setLoading(true);
    try {
      if (A.track?.id !== first.id) await stageCopilotTrack("A", first);
      if (B.track?.id !== next.id) await stageCopilotTrack("B", next);
    } finally {
      setLoading(false);
    }
  }

  let step: ReactNode;
  if (!s.coachMode) {
    step = (
      <>
        <p>
          Practice a two-track mix with live feedback on tempo, beat timing, and
          the handoff.
        </p>
        <div className="recommend-actions">
          <button onClick={() => setCoachMode("guided")}>
            Start guided mix
          </button>
          <button onClick={() => setCoachMode("ear")}>Practice by ear</button>
        </div>
      </>
    );
  } else if (s.coachReport && activeDrill) {
    const next = coachPath.find(({ id }) => s.coachProgress[id].passes === 0);
    const canRetake = !final && history.length > 0;
    const previous = final ? history[1] : undefined;
    const current = final ? history[0] : undefined;
    const improved = coachPath.filter(
      ({ id }) =>
        id !== "final" &&
        current?.skills?.[id] === true &&
        previous?.skills?.[id] === false,
    );
    const slipped = coachPath.filter(
      ({ id }) =>
        id !== "final" &&
        current?.skills?.[id] === false &&
        previous?.skills?.[id] === true,
    );
    step = (
      <>
        <b>
          {s.coachReport.score === undefined
            ? s.coachReport.passed
              ? "Drill passed"
              : "Try another pass"
            : `Final challenge score · ${s.coachReport.score} / 3`}
        </b>
        {s.coachReport.score !== undefined && (
          <small>Personal best · {s.coachProgress.final.bestScore} / 3</small>
        )}
        {previous && <small>Previous final mix · {previous.score} / 3</small>}
        {improved.length > 0 && (
          <small>
            Newly passed · {improved.map(({ title }) => title).join(", ")}
          </small>
        )}
        {slipped.length > 0 && (
          <small>
            Passed last time · {slipped.map(({ title }) => title).join(", ")}
          </small>
        )}
        <ul className="coach-feedback">
          {s.coachReport.feedback.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {s.coachReport.timeline && (
          <CoachReviewTimeline timeline={s.coachReport.timeline} live />
        )}
        <div className="recommend-actions">
          <button onClick={() => setCoachMode(activeDrill.id)}>
            {final ? "Repeat challenge" : "Repeat drill"}
          </button>
          {canRetake && (
            <button onClick={() => setCoachMode("final")}>
              Retake final mix
            </button>
          )}
          {s.coachReport.passed &&
            next &&
            !(canRetake && next.id === "final") &&
            !recommendation && (
              <button onClick={() => setCoachMode(next.id)}>
                Next: {next.title}
              </button>
            )}
        </div>
      </>
    );
  } else if (result) {
    const beats = Math.max(0, result.lastBeat - result.startBeat);
    step = (
      <>
        <b>Mix reviewed</b>
        <ul className="coach-feedback">
          <li>
            {beats.toFixed(1)} beats across the fader.{" "}
            {beats < 16
              ? "Try spreading the handoff over four bars."
              : "You gave the handoff at least four bars to develop."}
          </li>
          <li>
            Largest sampled gap was {result.bpmGap.toFixed(1)} BPM and{" "}
            {result.phaseGap.toFixed(2)} beats.{" "}
            {result.bpmGap > allowedBpmGap || result.phaseGap > allowedPhaseGap
              ? "Match the kick drums before opening Deck B."
              : "The decks stayed close at the points checked."}
          </li>
          <li>
            {result.phrase === null
              ? "Count in groups of four and listen for the next section change."
              : result.phrase
                ? "You started near an estimated phrase marker."
                : "Try starting near a marked phrase change."}
          </li>
          <li>
            {result.bassCut
              ? "You lowered one deck’s lows while both sides of the fader were open."
              : "On your next mix, try turning down the incoming lows during the overlap and listen for more space."}
          </li>
        </ul>
        <div className="recommend-actions">
          <button onClick={() => setCoachMode(s.coachMode)}>
            Rehearse again
          </button>
          {guided && (
            <button onClick={() => setCoachMode("ear")}>Practice by ear</button>
          )}
        </div>
      </>
    );
  } else if (s.autoQueue || s.transitioning) {
    step = (
      <p>
        Finish the active transition or turn off automatic progression before
        rehearsing a manual blend.
      </p>
    );
  } else if (!A.track || !B.track || A.track.id === B.track.id) {
    step = (
      <>
        <p>
          Load two different tracks. Deck A is your first song. Deck B is the
          song you’ll bring in.
        </p>
        <div className="recommend-actions">
          <button
            disabled={
              !s.ready ||
              loading ||
              !canStageCopilotTrack("A") ||
              !canStageCopilotTrack("B")
            }
            onClick={() => void loadPracticePair()}
          >
            Load two practice tracks
          </button>
          <button onClick={() => patch({ view: "Music Library" })}>
            Open library
          </button>
        </div>
      </>
    );
  } else if (A.loop || B.loop) {
    step = (
      <p>
        Turn off active deck loops to rehearse a continuous four-bar transition.
      </p>
    );
  } else if (
    !s.coachAttempt &&
    audio.cross > 0.1 &&
    s.coachMode !== "beatmatch" &&
    (!final || final.beatmatch)
  ) {
    step = (
      <>
        <p>
          Move the crossfader left. That puts Deck A on the master output while
          you prepare Deck B.
        </p>
        {(guided || activeDrill) && (
          <div className="recommend-actions">
            <button onClick={() => void command({ type: "cross", value: 0 })}>
              Set crossfader to A
            </button>
          </div>
        )}
      </>
    );
  } else if (!A.playing || !B.playing) {
    const id = A.playing ? "B" : "A";
    step = (
      <>
        <p>
          {id === "A"
            ? "Start Deck A and count four kicks. That gives you one bar."
            : "Start Deck B with the crossfader still on A. B can run while A stays on the master output."}
        </p>
        {(guided || activeDrill) && (
          <div className="recommend-actions">
            <button onClick={() => void command({ type: "play", id })}>
              {id === "A" ? "Start the first deck" : "Start the incoming deck"}
            </button>
          </div>
        )}
      </>
    );
  } else if (!match) {
    step = (
      <p>
        Use tracks with a known BPM and first downbeat to get timing feedback.
        Set them in track metadata or try the bundled practice tracks.
      </p>
    );
  } else if (s.coachDrill) {
    step = <CoachDrillStep drill={s.coachDrill} match={match} />;
  } else if (guided && !matched && !s.coachAttempt) {
    step = (
      <>
        <p>
          Decks are {match.bpmGap.toFixed(1)} BPM apart and{" "}
          {match.phaseGap.toFixed(2)} beats out of phase. Match the pace and
          line up the kicks before you move the fader.
        </p>
        <div className="recommend-actions">
          <button onClick={() => void command({ type: "sync", id: "B" })}>
            Match Deck B to A
          </button>
        </div>
      </>
    );
  } else {
    const nextPhrase = audio
      .deckPhraseBeats("A")
      .find((beat) => beat > match.beat);
    step = (
      <>
        {s.coachAttempt ? (
          <p>
            Move the fader across to B. Keep listening to the kicks and let the
            transition develop over four bars.
          </p>
        ) : (
          <p>
            {guided
              ? "The decks are close. Count four bars and move the crossfader gradually from A to B."
              : "Match Deck B’s tempo and cue by ear, then take the fader from A to B over four bars. Timing feedback appears after the mix."}
          </p>
        )}
        {guided && !s.coachAttempt && nextPhrase !== undefined && (
          <small>
            Next estimated phrase change in {Math.ceil(nextPhrase - match.beat)}{" "}
            beats.
          </small>
        )}
        {guided && s.coachAttempt && (
          <small>
            About{" "}
            {Math.max(0, match.beat - s.coachAttempt.startBeat).toFixed(0)}{" "}
            beats into the blend. Aim for 16.
          </small>
        )}
        {!guided && !s.coachAttempt && (
          <small>
            At a comfortable practice volume, move the crossfader toward the
            center to hear both kicks. Adjust tempo if they drift, or the cue if
            they stay a fixed distance apart. Return to A before your full pass.
          </small>
        )}
        {guided && !s.coachAttempt && (
          <small>
            Try lowering Deck B’s Low EQ during the overlap. Bring its bass back
            as Deck A fades away.
          </small>
        )}
        {!guided && s.level === "Basic" && (
          <div className="recommend-actions">
            <button onClick={() => setLevel("Intermediate")}>
              Show tempo controls
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <section className="mix-coach" aria-label="DJ Coach">
      <div className="mix-coach-title">
        <h3>DJ Coach</h3>
        {s.coachMode && (
          <button onClick={() => setCoachMode(null)}>End practice</button>
        )}
      </div>
      {activeDrill && <b>{activeDrill.title}</b>}
      {final && !s.coachReport && (
        <small>
          Earn one point per skill in a single mix. Use manual tempo and cue
          controls. The fade is captured locally for replay in this review.
        </small>
      )}
      {!s.coachMode && (
        <div
          className="coach-switch"
          role="group"
          aria-label="DJ Coach sections"
        >
          {["Practice", "Scores", "Loops"].map((tab) => (
            <button
              key={tab}
              aria-pressed={panel === tab}
              onClick={() => setPanel(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      )}
      {(s.coachMode || panel === "Practice") && step}
      {!s.coachMode && panel === "Loops" && <CoachSavedLoops />}
      {!s.coachMode && panel === "Scores" && !history.length && (
        <small>Complete a final mix to see your scores here.</small>
      )}
      {recommendation && (
        <div className="coach-history">
          <b>Recommended drill</b>
          <small>
            You missed this skill in {recommendation.misses} of{" "}
            {recommendation.attempts} scored{" "}
            {recommendation.attempts === 1 ? "mix" : "mixes"}.
          </small>
          <div className="recommend-actions">
            <button onClick={() => setCoachMode(recommendation.drill.id)}>
              Practice {recommendation.drill.title}
            </button>
          </div>
        </div>
      )}
      {showScores && history.length > 0 && (
        <details className="coach-history" open={!s.coachMode}>
          <summary>Score history</summary>
          <small>Up to {finalHistoryLimit} final mixes, newest first.</small>
          <ol className="coach-feedback" aria-label="Final challenge scores">
            {history.map(({ completedAt, score, skills }, index) => (
              <li key={index}>
                <b>{score} / 3</b>
                {" · "}
                {completedAt === null ? (
                  "Earlier attempt"
                ) : (
                  <time dateTime={new Date(completedAt).toISOString()}>
                    {scoreDate.format(completedAt)}
                  </time>
                )}
                {skills && (
                  <ul className="coach-score-skills">
                    {coachPath.map(({ id, title }) =>
                      id === "final" ? null : (
                        <li key={id}>
                          {title} · {skills[id] ? "Passed" : "Missed"}
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </details>
      )}
      {!s.coachMode && panel === "Practice" && (
        <ol className="coach-path" aria-label="DJ Coach practice path">
          {coachPath.map(({ id, title, level }) => {
            const progress = s.coachProgress[id];
            return (
              <li key={id}>
                <button onClick={() => setCoachMode(id)}>{title}</button>
                <small>
                  {level} ·{" "}
                  {id === "final" && progress.bestScore !== undefined
                    ? `Best ${progress.bestScore} / 3 · ${progress.attempts} ${progress.attempts === 1 ? "attempt" : "attempts"}`
                    : progress.passes
                      ? `${progress.passes} passed`
                      : progress.attempts
                        ? "In progress"
                        : "Ready"}
                </small>
                {progress.latest && (
                  <details>
                    <summary>Last review</summary>
                    {progress.latest.score !== undefined && (
                      <small>Latest score · {progress.latest.score} / 3</small>
                    )}
                    <ul className="coach-feedback">
                      {progress.latest.feedback.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    {progress.latest.timeline && (
                      <CoachReviewTimeline
                        timeline={progress.latest.timeline}
                      />
                    )}
                  </details>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {(result || (panel === "Scores" && !s.coachMode)) && s.coachRuns > 0 && (
        <small>Mixes reviewed on this device: {s.coachRuns}</small>
      )}
    </section>
  );
}
