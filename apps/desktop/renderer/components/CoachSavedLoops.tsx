import { useEffect, useState, type FormEvent } from "react";
import {
  coachLoopFilename,
  coachLoopNameLimit,
  listCoachLoops,
  removeCoachLoop,
  type SavedCoachLoop,
} from "../../../../packages/intelligence/coach-loop-library";
import type { CoachLoopRange } from "../../../../packages/intelligence/coach-timeline";
import {
  coachReplayBlocked,
  downloadBlob,
  message,
  playSavedCoachLoop,
  saveCoachReviewLoop,
  stopCoachReplay,
  useStudio,
} from "../studio";

export function CoachSavedLoops({
  range,
  inReview = false,
}: {
  range?: CoachLoopRange | null;
  inReview?: boolean;
}) {
  const [loops, setLoops] = useState<SavedCoachLoop[] | null>(null);
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const playing = useStudio((state) => state.coachReplayPlaying);
  const blocked = coachReplayBlocked();

  useEffect(() => {
    let active = true;
    void listCoachLoops().then(
      (saved) => {
        if (active) setLoops(saved);
      },
      (error) => {
        if (active) setNotice(message(error));
      },
    );
    return () => {
      active = false;
      stopCoachReplay();
    };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!range || !name.trim() || busy) return;
    setBusy(true);
    setNotice("");
    try {
      const saved = await saveCoachReviewLoop(name, range);
      setLoops((items) => [saved, ...(items ?? [])]);
      setName("");
      setNotice(`Saved ${saved.name}.`);
    } catch (error) {
      setNotice(message(error));
    } finally {
      setBusy(false);
    }
  }

  async function remove(loop: SavedCoachLoop) {
    setBusy(true);
    try {
      stopCoachReplay();
      await removeCoachLoop(loop.id);
      setLoops((items) => items?.filter(({ id }) => id !== loop.id) ?? []);
      setNotice(`Removed ${loop.name}.`);
      setConfirm(null);
    } catch (error) {
      setNotice(message(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="coach-history">
      {range && (
        <form
          className="coach-replay-selection"
          onSubmit={(event) => void save(event)}
        >
          <label>
            <small>Loop name</small>
            <input
              type="text"
              maxLength={coachLoopNameLimit}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <button disabled={!loops || !name.trim() || busy}>Save loop</button>
        </form>
      )}
      {notice && <small role="status">{notice}</small>}
      <details open={inReview && !!loops?.length ? true : undefined}>
        <summary>
          Saved review loops{loops?.length ? ` (${loops.length})` : ""}
        </summary>
        {loops?.length === 0 && (
          <small>Saved loops will appear here on this device.</small>
        )}
        {blocked && !!loops?.length && (
          <small>Pause playback to listen to a saved loop.</small>
        )}
        {loops && loops.length > 0 && (
          <ul className="coach-feedback" aria-label="Saved review loops">
            {loops.map((loop) => (
              <li key={loop.id}>
                <b>{loop.name}</b> · {loop.duration.toFixed(1)} s
                <div className="recommend-actions">
                  <button
                    disabled={blocked}
                    onClick={() => void playSavedCoachLoop(loop.wav, false)}
                  >
                    Play saved loop
                  </button>
                  <button
                    disabled={blocked}
                    onClick={() => void playSavedCoachLoop(loop.wav, true)}
                  >
                    Repeat saved loop
                  </button>
                  <button
                    onClick={() =>
                      downloadBlob(loop.wav, coachLoopFilename(loop.name))
                    }
                  >
                    Download WAV
                  </button>
                  {confirm === loop.id ? (
                    <>
                      <button disabled={busy} onClick={() => void remove(loop)}>
                        Confirm removal
                      </button>
                      <button onClick={() => setConfirm(null)}>
                        Cancel removal
                      </button>
                    </>
                  ) : (
                    <button disabled={busy} onClick={() => setConfirm(loop.id)}>
                      Remove
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </details>
      {!inReview && playing && (
        <button onClick={stopCoachReplay}>Stop replay</button>
      )}
    </div>
  );
}
