import { useEffect, useState } from "react";
import { voices } from "../../../../packages/beat-engine/pattern";
import type { LiveClipBars } from "../../../../packages/audio-engine/engine";
import { audio, message, notify, padSampleState } from "../studio";

export function LiveClips() {
  const [bars, setBars] = useState<LiveClipBars>(0);
  const [keyLock, setKeyLock] = useState(false);
  const [status, setStatus] = useState(clipStatuses);
  const states = status.split("|");
  useEffect(() => {
    const timer = setInterval(() => setStatus(clipStatuses()), 50);
    return () => clearInterval(timer);
  }, []);
  const pads = voices.flatMap((name, index) => {
    const { sample, busy } = padSampleState(index);
    return sample ? [{ name, index, sample, busy }] : [];
  });
  return (
    <section className="form-body" aria-label="Live clips">
      <h3>Live clips</h3>
      {pads.length ? (
        <>
          <label>
            Launch mode
            <select
              aria-label="Clip launch mode"
              value={bars}
              onChange={(event) =>
                setBars(Number(event.target.value) as LiveClipBars)
              }
            >
              <option value={0}>One-shot · next beat</option>
              <option value={1}>1-bar loop · next bar</option>
              <option value={2}>2-bar loop · next bar</option>
              <option value={4}>4-bar loop · next bar</option>
            </select>
          </label>
          {bars !== 0 && (
            <label>
              <input
                type="checkbox"
                checked={keyLock}
                onChange={(event) => setKeyLock(event.target.checked)}
              />
              Key lock for new loops
            </label>
          )}
          <div className="scene-pads">
            {pads.map(({ name, index, sample, busy }) => {
              const state = states[index];
              return (
                <div key={index}>
                  <button
                    aria-label={`Launch clip on ${name}`}
                    disabled={busy || !!state}
                    onClick={() =>
                      void audio
                        .launchLiveClip(index, bars, keyLock)
                        .then(() => setStatus(clipStatuses()))
                        .catch((error) => notify(message(error)))
                    }
                  >
                    {sample.name}
                    <small>{state || name}</small>
                    {state && audio.liveClipKeyLocked(index) && (
                      <small>Key locked</small>
                    )}
                  </button>
                  {state && (
                    <button
                      aria-label={`Stop clip on ${name}`}
                      onClick={() => {
                        audio.stopLiveClip(index);
                        setStatus(clipStatuses());
                      }}
                    >
                      {state === "Queued" ? "Cancel" : "Stop"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <small>Assign a WAV sample to a pad to launch it here.</small>
      )}
    </section>
  );
}

function clipStatuses() {
  return voices.map((_, index) => audio.liveClipState(index)).join("|");
}
