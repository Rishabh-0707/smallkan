export interface AudioDiagnosticEvent {
  kind: "context" | "clock" | "scheduler" | "follow";
  at: number;
  detail: string;
}
export class AudioDiagnostics {
  contextInterruptions = 0;
  clockStalls = 0;
  lateSteps = 0;
  followDeadlines = 0;
  maxLatenessMs = 0;
  events: AudioDiagnosticEvent[] = [];
  samples: {
    wall: number;
    audio: number;
    state: string;
    demand: boolean;
    wallDelta: number | null;
    audioDelta: number | null;
  }[] = [];
  private previous:
    { wall: number; audio: number; demand: boolean } | undefined;
  private stalling = false;
  private frozenIntervals = 0;
  sample(wall: number, audio: number, state: string, demand: boolean) {
    const last = this.previous;
    this.previous = { wall, audio, demand };
    this.samples.push({
      wall,
      audio,
      state,
      demand,
      wallDelta: last ? wall - last.wall : null,
      audioDelta: last ? (audio - last.audio) * 1000 : null,
    });
    if (this.samples.length > 120) this.samples.shift();
    if (!last || !demand || !last.demand || state !== "running") {
      this.stalling = false;
      this.frozenIntervals = 0;
      return false;
    }
    const elapsed = wall - last.wall;
    const stalled =
      elapsed >= 250 && (audio - last.audio) * 1000 < elapsed * 0.5;
    if (stalled && !this.stalling) {
      this.clockStalls++;
      this.add(
        "clock",
        wall,
        "Audio clock advanced less than half of elapsed wall time · wall " +
          elapsed.toFixed(1) +
          " ms, audio " +
          ((audio - last.audio) * 1000).toFixed(1) +
          " ms",
      );
    }
    this.stalling = stalled;
    this.frozenIntervals = audio === last.audio ? this.frozenIntervals + 1 : 0;
    return this.frozenIntervals >= 3;
  }
  context(state: string, demand: boolean) {
    if (demand && state !== "running" && state !== "closed") {
      this.contextInterruptions++;
      this.add("context", performance.now(), "Audio context entered " + state);
    }
    this.previous = undefined;
    this.frozenIntervals = 0;
  }
  recovery(recovered: boolean) {
    this.add(
      "clock",
      performance.now(),
      recovered
        ? "Audio clock resumed after automatic recovery"
        : "Automatic audio recovery timed out. Check the output and use Resume audio.",
    );
  }
  followLate(ms: number) {
    this.followDeadlines++;
    this.add(
      "follow",
      performance.now(),
      "Follower scheduling horizon late by " + ms.toFixed(1) + " ms",
    );
  }
  missedStep(latenessMs: number) {
    this.lateSteps++;
    this.maxLatenessMs = Math.max(this.maxLatenessMs, latenessMs);
    // Count every missed deadline, retain a bounded recent event history.
    this.add(
      "scheduler",
      performance.now(),
      "Sequencer step late by " + latenessMs.toFixed(1) + " ms",
    );
  }
  private add(kind: AudioDiagnosticEvent["kind"], at: number, detail: string) {
    this.events.push({ kind, at, detail });
    if (this.events.length > 100) this.events.shift();
  }
  reset() {
    this.contextInterruptions = 0;
    this.clockStalls = 0;
    this.lateSteps = 0;
    this.followDeadlines = 0;
    this.maxLatenessMs = 0;
    this.events = [];
    this.samples = [];
    this.previous = undefined;
    this.stalling = false;
    this.frozenIntervals = 0;
  }
  snapshot() {
    return {
      contextInterruptions: this.contextInterruptions,
      clockStalls: this.clockStalls,
      lateSteps: this.lateSteps,
      followDeadlines: this.followDeadlines,
      maxLatenessMs: this.maxLatenessMs,
      events: this.events.map((event) => ({ ...event })),
      samples: this.samples.map((sample) => ({ ...sample })),
    };
  }
}
