import { useState } from "react";
import { PadSampleSlicer } from "./PadSampleSlicer";
import { voices } from "../../../../packages/beat-engine/pattern";
import {
  assignPadSample,
  padSampleState,
  previewPadSample,
  resetPadSample,
  savePadSampleTrim,
} from "../studio";

function PadSampleTrim({
  voice,
  sample,
  busy,
}: {
  voice: number;
  sample: NonNullable<ReturnType<typeof padSampleState>["sample"]>;
  busy: boolean;
}) {
  const [start, setStart] = useState(String(sample.start));
  const [end, setEnd] = useState(String(sample.end));
  const first = Number(start);
  const last = Number(end);
  const valid =
    start !== "" &&
    end !== "" &&
    first >= 0 &&
    last <= sample.buffer.duration &&
    first < last;
  return (
    <>
      <small>
        {sample.name} · {sample.buffer.duration.toFixed(3)} s
      </small>
      <div className="row pattern-library-actions">
        <label>
          Trim start (s)
          <input
            aria-label="Pad sample trim start"
            type="number"
            min="0"
            max={sample.buffer.duration}
            step="0.001"
            value={start}
            disabled={busy}
            onChange={(event) => setStart(event.target.value)}
          />
        </label>
        <label>
          Trim end (s)
          <input
            aria-label="Pad sample trim end"
            type="number"
            min="0"
            max={sample.buffer.duration}
            step="0.001"
            value={end}
            disabled={busy}
            onChange={(event) => setEnd(event.target.value)}
          />
        </label>
        <button
          disabled={busy || !valid}
          onClick={() => void savePadSampleTrim(voice, first, last)}
        >
          Save trim
        </button>
        <button disabled={busy} onClick={() => void resetPadSample(voice)}>
          Restore built-in sound
        </button>
      </div>
    </>
  );
}

export function PadSampleEditor({
  voice,
  selectVoice,
}: {
  voice: number;
  selectVoice: (voice: number) => void;
}) {
  const { sample, busy } = padSampleState(voice);
  return (
    <div className="form-body" role="group" aria-label="Pad sample">
      <label>
        Pad sample
        <select
          aria-label="Pad for sample"
          value={voice}
          onChange={(event) => selectVoice(Number(event.target.value))}
        >
          {voices.map((name, index) => (
            <option key={name} value={index}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Import WAV sample
        <input
          aria-label="Import WAV sample"
          type="file"
          accept=".wav,audio/wav,audio/x-wav"
          disabled={busy}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void assignPadSample(voice, file);
          }}
        />
      </label>
      {sample ? (
        <>
          <PadSampleTrim
            key={JSON.stringify([voice, sample.name, sample.start, sample.end])}
            voice={voice}
            sample={sample}
            busy={busy}
          />
          <PadSampleSlicer key={voice} voice={voice} buffer={sample.buffer} busy={busy} />
        </>
      ) : (
        <small>Built-in sound · WAV samples up to 10 seconds</small>
      )}
      <button disabled={busy} onClick={() => void previewPadSample(voice)}>
        Preview pad sample
      </button>
    </div>
  );
}
