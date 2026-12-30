import { useEffect, useRef, useState } from "react";
import { playBlendPreview } from "../../../../packages/audio-engine/blend-preview";
import { registerKeyLock } from "../../../../packages/audio-engine/key-lock";
import { analyseBlendClashes } from "../../../../packages/intelligence/blend-clashes";
import { timeLabel } from "../../../../packages/music-library/types";
import {
  approveReviewedBlend,
  audio,
  message,
  notify,
  readReviewedBlend,
  reviewedBlendProblem,
  useStudio,
} from "../studio";

function cueLabel(at: number, beat: number) {
  return `Bar ${beat / 4 + 1} · ${timeLabel(at)}.${Math.floor(at * 10) % 10}`;
}

export function BlendReview() {
  const from = useStudio((s) => s.blendFrom);
  const [draft, setDraft] = useState(() => readReviewedBlend(from));
  const [advice, setAdvice] = useState<Awaited<
    ReturnType<typeof analyseBlendClashes>
  > | null>(null);
  const [analysisFailed, setAnalysisFailed] = useState(false);
  const [cleaner, setCleaner] = useState(false);
  const [cutLows, setCutLows] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [, tick] = useState(0);
  const preview = useRef<{ stop?: () => void } | null>(null);
  const cancelPreview = () => {
    const current = preview.current;
    preview.current = null;
    current?.stop?.();
  };
  useEffect(() => {
    const timer = setInterval(() => tick((value) => value + 1), 250);
    return () => {
      clearInterval(timer);
      const current = preview.current;
      preview.current = null;
      current?.stop?.();
    };
  }, []);
  useEffect(() => {
    if (!draft) return;
    const controller = new AbortController();
    void analyseBlendClashes(
      draft.outgoing,
      draft.arriving,
      draft.plan,
      draft.position,
      draft.from === "A" ? draft.cross : 1 - draft.cross,
      controller.signal,
    )
      .then((result) => {
        if (!controller.signal.aborted) setAdvice(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setAnalysisFailed(true);
      });
    return () => controller.abort();
  }, [draft]);
  const candidate = cleaner && advice?.cleaner ? advice.cleaner : null;
  const reviewed =
    draft && candidate ? { ...draft, plan: candidate.plan } : draft;
  const risks = candidate?.risks ?? advice?.primary;
  const bassCut =
    cutLows && risks?.bassBars.length ? (draft?.suggestedBassCut ?? 0) : 0;
  const previewBlend = async () => {
    if (preview.current) {
      cancelPreview();
      setPreviewing(false);
      return;
    }
    if (!reviewed) return;
    const request: { stop?: () => void } = {};
    preview.current = request;
    setPreviewing(true);
    try {
      await audio.resumeAudio();
      if (reviewed.keyLocks.A || reviewed.keyLocks.B)
        await registerKeyLock(audio.ctx);
      if (preview.current !== request) return;
      request.stop = playBlendPreview(
        audio.ctx,
        reviewed.from,
        reviewed.buffers,
        reviewed.outTrack,
        reviewed.plan,
        reviewed.keyLocks,
        reviewed.cross,
        () => {
          if (preview.current === request) {
            preview.current = null;
            setPreviewing(false);
          }
        },
        () => notify("Preview stopped because its key-lock processor failed."),
        bassCut,
      );
    } catch (error) {
      if (preview.current !== request) return;
      preview.current = null;
      setPreviewing(false);
      notify(message(error));
    }
  };
  const refreshPlan = () => {
    cancelPreview();
    setPreviewing(false);
    setAdvice(null);
    setAnalysisFailed(false);
    setCleaner(false);
    setCutLows(false);
    setDraft(readReviewedBlend(from));
  };
  if (!reviewed) {
    return (
      <>
        <p>
          Load two different tracks with known tempo grids and enough audio for
          four bars. The playback rates must stay within ±25% throughout the
          overlap.
        </p>
        <button onClick={refreshPlan}>Refresh blend plan</button>
      </>
    );
  }
  const { plan } = reviewed;
  const problem = reviewedBlendProblem(reviewed);
  const level = Math.round(plan.levelDifferenceDb);
  const bpm =
    plan.maxBpm - plan.minBpm < 0.05
      ? plan.minBpm.toFixed(1)
      : `${plan.minBpm.toFixed(1)}–${plan.maxBpm.toFixed(1)}`;
  const approve = () => {
    cancelPreview();
    setPreviewing(false);
    approveReviewedBlend(reviewed, bassCut);
  };
  return (
    <>
      <dl className="blend-cues">
        <div>
          <dt>Mix out · Deck {reviewed.from}</dt>
          <dd>
            <strong>{reviewed.outTrack.title}</strong>
          </dd>
          <dd>{cueLabel(plan.outAt, plan.outBeat)}</dd>
          <dd>
            <small>
              {plan.outPhrase
                ? "Detected phrase change"
                : "Downbeat selected from the source levels"}
            </small>
          </dd>
        </div>
        <div>
          <dt>Cue in · Deck {reviewed.to}</dt>
          <dd>
            <strong>{reviewed.inTrack.title}</strong>
          </dd>
          <dd>{cueLabel(plan.inAt, plan.inBeat)}</dd>
          <dd>
            <small>
              {plan.inPhrase
                ? "Detected phrase change"
                : "Downbeat selected from the source levels"}
            </small>
          </dd>
        </div>
      </dl>
      <p>
        {plan.bars} bars · {plan.seconds.toFixed(1)} seconds · {bpm} BPM. During
        this overlap, the incoming source{" "}
        {level
          ? `is about ${Math.abs(level)} dB ${level > 0 ? "louder" : "quieter"}`
          : "is close in level"}
        .
      </p>
      <section className="blend-clashes" aria-label="Blend clash check">
        <h3>Blend clash check</h3>
        {risks ? (
          <>
            {risks.vocalBars.length > 0 && (
              <p>
                <strong>Possible vocal overlap.</strong> Both tracks have
                vocal-like midrange in blend{" "}
                {risks.vocalBars.length === 1 ? "bar" : "bars"}{" "}
                {risks.vocalBars.join(", ")}. Listen for competing vocals or
                leads.
              </p>
            )}
            {risks.bassBars.length > 0 && (
              <p>
                <strong>Bass clash risk.</strong> Low-frequency energy overlaps
                in blend {risks.bassBars.length === 1 ? "bar" : "bars"}{" "}
                {risks.bassBars.join(", ")}.
              </p>
            )}
            {!risks.vocalBars.length && !risks.bassBars.length && (
              <p>No strong overlap flagged in these four bars.</p>
            )}
            {advice?.cleaner && (
              <div className="blend-alternative">
                <button
                  onClick={() => {
                    cancelPreview();
                    setPreviewing(false);
                    setCutLows(false);
                    setCleaner(!cleaner);
                  }}
                >
                  {cleaner ? "Use original cues" : "Try cleaner cues"}
                </button>
                {!cleaner && (
                  <small>
                    Mix out at{" "}
                    {cueLabel(
                      advice.cleaner.plan.outAt,
                      advice.cleaner.plan.outBeat,
                    )}
                    . Cue in at{" "}
                    {cueLabel(
                      advice.cleaner.plan.inAt,
                      advice.cleaner.plan.inBeat,
                    )}
                    .
                  </small>
                )}
              </div>
            )}
            {risks.bassBars.length > 0 &&
              (reviewed.suggestedBassCut ? (
                <label className="blend-eq">
                  <input
                    type="checkbox"
                    checked={cutLows}
                    onChange={(event) => {
                      cancelPreview();
                      setPreviewing(false);
                      setCutLows(event.target.checked);
                    }}
                  />
                  Cut Deck {reviewed.to} lows by {reviewed.suggestedBassCut} dB
                  during the blend
                </label>
              ) : (
                <small>
                  The incoming low EQ is already near its minimum. Audition a
                  different cue.
                </small>
              ))}
            {risks.vocalBars.length > 0 && !advice?.cleaner && (
              <small>
                Try an instrumental phrase or a small cut to the incoming mids.
                EQ leaves the vocals in the mix.
              </small>
            )}
            <small>
              Estimates use source audio before mixer EQ. Centered instruments
              can trigger the vocal warning.
            </small>
          </>
        ) : (
          <p>
            {analysisFailed
              ? "Clash check unavailable for this blend."
              : "Checking the two tracks for overlap…"}
          </p>
        )}
      </section>
      <p className="hint">
        Both versions follow the tempo grids and use each deck’s key-lock
        setting. The preview plays on system output alongside any live audio.
        The selected bass cut is included in the preview and live blend.
      </p>
      {problem && <p className="hint">{problem}</p>}
      <div className="row blend-actions">
        <button onClick={() => void previewBlend()}>
          {previewing ? "Stop preview" : "Preview blend"}
        </button>
        <button onClick={refreshPlan}>Refresh blend plan</button>
        <button className="primary" disabled={!!problem} onClick={approve}>
          Approve and schedule blend
        </button>
      </div>
    </>
  );
}
