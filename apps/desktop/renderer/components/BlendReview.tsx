import { useEffect, useRef, useState } from "react";
import { playBlendPreview } from "../../../../packages/audio-engine/blend-preview";
import { registerKeyLock } from "../../../../packages/audio-engine/key-lock";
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
      if (draft.keyLocks.A || draft.keyLocks.B)
        await registerKeyLock(audio.ctx);
      if (preview.current !== request) return;
      request.stop = playBlendPreview(
        audio.ctx,
        draft.from,
        draft.buffers,
        draft.outTrack,
        draft.plan,
        draft.keyLocks,
        draft.cross,
        () => {
          if (preview.current === request) {
            preview.current = null;
            setPreviewing(false);
          }
        },
        () => notify("Preview stopped because its key-lock processor failed."),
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
          Load two different tracks with known tempo grids and enough audio for
          four bars. The playback rates must stay within ±25% throughout the
          overlap.
        </p>
        <button onClick={refreshPlan}>Refresh blend plan</button>
      </>
    );
  }
  const { plan } = draft;
  const problem = reviewedBlendProblem(draft);
  const level = Math.round(plan.levelDifferenceDb);
  const bpm =
    plan.maxBpm - plan.minBpm < 0.05
      ? plan.minBpm.toFixed(1)
      : `${plan.minBpm.toFixed(1)}–${plan.maxBpm.toFixed(1)}`;
  const approve = () => {
    cancelPreview();
    setPreviewing(false);
    approveReviewedBlend(draft);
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
        {plan.bars} bars · {plan.seconds.toFixed(1)} seconds · {bpm} BPM. During
        this overlap, the incoming source{" "}
        {level
          ? `is about ${Math.abs(level)} dB ${level > 0 ? "louder" : "quieter"}`
          : "is close in level"}
        .
      </p>
      <p className="hint">
        Both versions follow the tempo grids and use each deck’s key-lock
        setting. The preview plays on system output alongside any live audio.
        Mixer effects apply to the live blend.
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
