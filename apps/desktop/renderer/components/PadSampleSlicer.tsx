import { useEffect, useMemo, useRef, useState } from "react";
import { waveform } from "../../../../packages/audio-engine/engine";
import { voices } from "../../../../packages/beat-engine/pattern";
import { assignPadSlice, padSampleState, previewPadSlice } from "../studio";

const maxSplits = 15;
const noSplits: number[] = [];

export function PadSampleSlicer({
  voice,
  buffer,
  busy,
}: {
  voice: number;
  buffer: AudioBuffer;
  busy: boolean;
}) {
  const [draft, setDraft] = useState<{
    source: AudioBuffer;
    splits: number[];
    slice: number;
  }>();
  const [splitTime, setSplitTime] = useState("");
  const [target, setTarget] = useState((voice + 1) % voices.length);
  const canvas = useRef<HTMLCanvasElement>(null);
  const peaks = useMemo(() => waveform(buffer).peaks, [buffer]);
  const splits = draft?.source === buffer ? draft.splits : noSplits;
  const selected = draft?.source === buffer ? draft.slice : 0;
  const boundaries = [0, ...splits, buffer.length];
  const start = boundaries[selected] / buffer.sampleRate;
  const end = boundaries[selected + 1] / buffer.sampleRate;
  const timeAt = (frame: number) => (frame / buffer.sampleRate).toFixed(3);
  const frame = Math.round(Number(splitTime) * buffer.sampleRate);
  const canSplit = !busy && splits.length < maxSplits;

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const draw = () => {
      const width = surface.clientWidth;
      const height = surface.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(2, window.devicePixelRatio);
      surface.width = Math.ceil(width * scale);
      surface.height = Math.ceil(height * scale);
      const context = surface.getContext("2d");
      if (!context) return;
      context.scale(scale, scale);
      const style = getComputedStyle(surface);
      context.fillStyle = style.getPropertyValue("--sample-region");
      context.fillRect(
        (width * start) / buffer.duration,
        0,
        (width * (end - start)) / buffer.duration,
        height,
      );
      context.strokeStyle = style.color;
      context.beginPath();
      context.moveTo(0, height / 2);
      context.lineTo(width, height / 2);
      for (let column = 0; column < width; column++) {
        const first = Math.floor((column * peaks.length) / width);
        const last = Math.ceil(((column + 1) * peaks.length) / width);
        let peak = 0;
        for (let index = first; index < last; index++)
          peak = Math.max(peak, peaks[index]);
        const extent = Math.min(1, peak) * height * 0.46;
        context.moveTo(column + 0.5, height / 2 - extent);
        context.lineTo(column + 0.5, height / 2 + extent);
      }
      context.stroke();
      context.fillStyle = style.getPropertyValue("--lime");
      for (const split of splits)
        context.fillRect((width * split) / buffer.length - 1, 0, 2, height);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(surface);
    return () => observer.disconnect();
  }, [buffer, end, peaks, splits, start]);

  function addSplit(next: number) {
    if (
      !canSplit ||
      !Number.isInteger(next) ||
      next < 1 ||
      next >= buffer.length ||
      splits.includes(next)
    )
      return;
    const ordered = [...splits, next].sort((a, b) => a - b);
    setDraft({
      source: buffer,
      splits: ordered,
      slice: ordered.indexOf(next) + 1,
    });
  }

  return (
    <section className="pad-slicer" aria-label="Sample slicer">
      <h3>Sample slices</h3>
      <small>
        Click the original WAV waveform to split it, then select a slice and a
        destination pad.
      </small>
      <canvas
        ref={canvas}
        className="pad-sample-waveform"
        role="img"
        aria-label="Sample waveform"
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          if (rect.width)
            addSplit(
              Math.round(
                ((event.clientX - rect.left) * buffer.length) / rect.width,
              ),
            );
        }}
      />
      <div className="row pattern-library-actions">
        <label>
          Split at (s)
          <input
            aria-label="Sample split time"
            type="number"
            min="0"
            max={buffer.duration}
            step="0.001"
            value={splitTime}
            disabled={!canSplit}
            onChange={(event) => setSplitTime(event.target.value)}
          />
        </label>
        <button
          disabled={
            !canSplit ||
            !splitTime ||
            !Number.isFinite(frame) ||
            frame < 1 ||
            frame >= buffer.length ||
            splits.includes(frame)
          }
          onClick={() => addSplit(frame)}
        >
          Add split
        </button>
        {splits.map((split, index) => (
          <button
            key={split}
            aria-label={`Remove split ${index + 1} at ${timeAt(split)} s`}
            disabled={busy}
            onClick={() =>
              setDraft({
                source: buffer,
                splits: splits.filter((point) => point !== split),
                slice: Math.min(selected, splits.length - 1),
              })
            }
          >
            Remove {timeAt(split)} s
          </button>
        ))}
      </div>
      <div className="row pattern-library-actions">
        <label>
          Slice
          <select
            aria-label="Sample slice"
            value={selected}
            disabled={busy}
            onChange={(event) =>
              setDraft({
                source: buffer,
                splits,
                slice: Number(event.target.value),
              })
            }
          >
            {boundaries.slice(0, -1).map((first, index) => (
              <option key={first} value={index}>
                Slice {index + 1} · {timeAt(first)}–
                {timeAt(boundaries[index + 1])} s
              </option>
            ))}
          </select>
        </label>
        <label>
          Destination pad
          <select
            aria-label="Slice destination pad"
            value={target}
            disabled={busy}
            onChange={(event) => setTarget(Number(event.target.value))}
          >
            {voices.map((name, index) => (
              <option key={name} value={index}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button
          disabled={busy || !splits.length}
          onClick={() => void previewPadSlice(voice, start, end)}
        >
          Preview slice
        </button>
        <button
          disabled={busy || !splits.length || padSampleState(target).busy}
          onClick={() => void assignPadSlice(voice, target, start, end)}
        >
          Assign slice to pad
        </button>
      </div>
    </section>
  );
}
