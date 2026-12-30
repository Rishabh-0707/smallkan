import { useEffect, useRef, useState } from "react";
import { playBlendPreview } from "../../../../packages/audio-engine/blend-preview";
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
  const [previewing, setPreviewing] = useState(false);
  const [approving, setApproving] = useState(false);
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
  const previewBlend = async () => {
    if (preview.current) {
      cancelPreview();
      setPreviewing(false);
      return;
    }
    if (!draft) return;
    const request: { stop?: () => void } = {};
    preview.current = request;
    setPreviewing(true);
    try {
      await audio.resumeAudio();
      if (preview.current !== request) return;
      request.stop = playBlendPreview(
        audio.ctx,
        draft.from,
        draft.buffers,
        draft.plan,
        draft.cross,
        () => {
          if (preview.current === request) {
            preview.current = null;
            setPreviewing(false);
          }
        },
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
    setDraft(readReviewedBlend(from));
  };
  if (!draft) {
    return (
      <>
        <p>
          Load two different tracks with steady tempos, known downbeats, and
          enough audio for a four-bar blend. The matching speed must be within
          ±25%.
        </p>
        <button onClick={refreshPlan}>Refresh blend plan</button>
      </>
    );
  }
  const { plan } = draft;
  const problem = reviewedBlendProblem(draft);
  const level = Math.round(plan.levelDifferenceDb);
  const approve = async () => {
    cancelPreview();
    setPreviewing(false);
    setApproving(true);
    await approveReviewedBlend(draft);
    setApproving(false);
  };
  return (
    <>
      <dl className="blend-cues">
        <div>
          <dt>Mix out · Deck {draft.from}</dt>
          <dd>
            <strong>{draft.outTrack.title}</strong>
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
          <dt>Cue in · Deck {draft.to}</dt>
          <dd>
            <strong>{draft.inTrack.title}</strong>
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
        {plan.bars} bars · {plan.seconds.toFixed(1)} seconds ·{" "}
        {plan.bpm.toFixed(1)} BPM. During this overlap, the incoming source{" "}
        {level
          ? `is about ${Math.abs(level)} dB ${level > 0 ? "louder" : "quieter"}`
          : "is close in level"}
        .
      </p>
      <p className="hint">
        Preview plays a dry blend on system output alongside any live audio.
        Deck effects and key lock apply to the approved playback.
      </p>
      {problem && <p className="hint">{problem}</p>}
      <div className="row blend-actions">
        <button disabled={approving} onClick={() => void previewBlend()}>
          {previewing ? "Stop preview" : "Preview blend"}
        </button>
        <button disabled={approving} onClick={refreshPlan}>
          Refresh blend plan
        </button>
        <button
          className="primary"
          disabled={!!problem || approving}
          onClick={() => void approve()}
        >
          Approve and schedule blend
        </button>
      </div>
    </>
  );
}
