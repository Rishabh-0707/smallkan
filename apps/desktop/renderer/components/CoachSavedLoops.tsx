import { Download, Upload, Play, Repeat, Trash2 } from "lucide-react";
import { useRef, useEffect, useState, type FormEvent } from "react";
import {
  coachLoopFilename,
  coachLoopNameLimit,
  listCoachLoops,
  exportCoachLoops,
  importCoachLoops,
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
  const picker = useRef<HTMLInputElement>(null);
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

  async function transfer(file?: File) {
    if (busy || !loops) return;
    setBusy(true);
    setNotice("");
    try {
      if (file) {
        const result = await importCoachLoops(file);
        setLoops(await listCoachLoops());
        setNotice(
          `Imported ${result.added} · Skipped ${result.skipped} duplicates`,
        );
      } else {
        const backup = await exportCoachLoops(loops);
        downloadBlob(backup, "smallkan-review-loops.skloops");
        setNotice(`Exported ${loops.length} saved loops with audio.`);
      }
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
      <details open={!inReview || !!loops?.length}>
        <summary>
          Saved review loops{loops?.length ? ` (${loops.length})` : ""}
        </summary>
        <div className="coach-transfer">
          <input
            hidden
            type="file"
            ref={picker}
            accept=".skloops"
            aria-label="Loop backup file"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void transfer(file);
            }}
          />
          <button
            disabled={busy || !loops}
            onClick={() => picker.current?.click()}
          >
            <Upload size={14} />
            Import backup
          </button>
          <button
            disabled={busy || !loops?.length}
            onClick={() => void transfer()}
          >
            <Download size={14} />
            Export all
          </button>
        </div>
        <small>
          Move names and audio together in one .skloops file. Import skips loops
          already saved here.
        </small>
        {loops?.length === 0 && (
          <small>Saved loops will appear here on this device.</small>
        )}
        {blocked && !!loops?.length && (
          <small>Pause playback to listen to a saved loop.</small>
        )}
        {loops && loops.length > 0 && (
          <ul className="coach-loop-list" aria-label="Saved review loops">
            {loops.map((loop) => (
              <li key={loop.id}>
                <b>{loop.name}</b> · {loop.duration.toFixed(1)} s
                <div className="recommend-actions">
                  <button
                    aria-label="Play saved loop"
                    title="Play saved loop"
                    disabled={blocked}
                    onClick={() => void playSavedCoachLoop(loop.wav, false)}
                  >
                    <Play size={15} />
                  </button>
                  <button
                    aria-label="Repeat saved loop"
                    title="Repeat saved loop"
                    disabled={blocked}
                    onClick={() => void playSavedCoachLoop(loop.wav, true)}
                  >
                    <Repeat size={15} />
                  </button>
                  <button
                    aria-label="Download WAV"
                    title="Download WAV"
                    onClick={() =>
                      downloadBlob(loop.wav, coachLoopFilename(loop.name))
                    }
                  >
                    <Download size={15} />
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
                    <button
                      aria-label="Remove"
                      title="Remove"
                      disabled={busy}
                      onClick={() => setConfirm(loop.id)}
                    >
                      <Trash2 size={15} />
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
