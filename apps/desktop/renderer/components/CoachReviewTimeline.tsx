import {
  coachPhaseLimit,
  peakCoachDrift,
  type CoachTimeline,
} from "../../../../packages/intelligence/coach-timeline";

export function CoachReviewTimeline({ timeline }: { timeline: CoachTimeline }) {
  const { openingBeat, duration, marker, bassSwap, points } = timeline;
  const peak = peakCoachDrift(points);
  const from = Math.min(0, marker);
  const to = Math.max(duration, marker, from + 1);
  const position = (beat: number) => `${((beat - from) / (to - from)) * 100}%`;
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
      <div className="coach-timeline-plot" aria-hidden="true">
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
    </section>
  );
}
