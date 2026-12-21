/** Stronger release claim than the general diagnostic soak's tolerated signal gaps. */
export function qualifyPlayback(value) {
  const r = value;
  if (!r || typeof r !== "object") return ["Missing playback report"];
  const failures = [];
  if (
    typeof r.elapsed !== "number" ||
    !Number.isFinite(r.elapsed) ||
    r.elapsed < 1200
  )
    failures.push("Less than 1,200 audio-clock seconds");
  if (
    typeof r.checks !== "number" ||
    !Number.isInteger(r.checks) ||
    r.checks < 2400 ||
    r.signalChecks !== r.checks
  )
    failures.push(
      "Every output probe must have signal across at least 2,400 probes",
    );
  const d = r.diagnostics;
  for (const key of [
    "contextInterruptions",
    "clockStalls",
    "lateSteps",
    "followDeadlines",
  ]) {
    if (d?.[key] !== 0) failures.push("Nonzero or missing " + key);
  }
  if (r.closed !== "closed" || r.playing !== false || r.sequence !== false)
    failures.push("Audio resources were not disposed");
  return failures;
}
