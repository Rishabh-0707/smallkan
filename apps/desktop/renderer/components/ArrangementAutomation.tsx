import { useState } from "react";
import { AutomationTimeline } from "./AutomationTimeline";
import {
  maxArrangementAutomationPoints,
  type ArrangementAutomationControl,
  type ArrangementAutomationMode,
  type ArrangementAutomationPoint,
} from "../../../../packages/beat-engine/arrangement-automation";

export function ArrangementAutomation({
  points,
  mode,
  bars,
  disabled,
  onChange,
  onModeChange,
}: {
  points: ArrangementAutomationPoint[];
  mode: ArrangementAutomationMode;
  bars: number;
  disabled: boolean;
  onChange: (points: ArrangementAutomationPoint[]) => boolean;
  onModeChange: (mode: ArrangementAutomationMode) => void;
}) {
  const [bar, setBar] = useState(1);
  const [control, setControl] =
    useState<ArrangementAutomationControl>("volume");
  const [value, setValue] = useState(1);
  const existing = points.find(
    (point) => point.bar === bar && point.control === control,
  );
  const full = points.length >= maxArrangementAutomationPoints;

  function selectPoint(
    nextBar: number,
    nextControl: ArrangementAutomationControl,
  ) {
    setBar(nextBar);
    setControl(nextControl);
    setValue(
      points.find(
        (point) => point.bar === nextBar && point.control === nextControl,
      )?.value ?? (nextControl === "volume" ? 1 : 0),
    );
  }

  return (
    <div role="group" aria-label="Track automation">
      <h3>Track automation</h3>
      <p>
        <small>
          Volume points scale the track level. Pan points offset the track pan.
        </small>
      </p>
      <div className="row pattern-library-actions">
        <label>
          Transition
          <select
            aria-label="Automation transition"
            value={mode}
            disabled={disabled}
            onChange={(event) =>
              onModeChange(event.target.value === "linear" ? "linear" : "step")
            }
          >
            <option value="step">Step</option>
            <option value="linear">Linear ramp</option>
          </select>
        </label>
        <label>
          Bar
          <input
            type="number"
            aria-label="Automation bar"
            min="1"
            max={Math.max(1, bars)}
            value={Number.isNaN(bar) ? "" : bar}
            disabled={disabled || !bars}
            onChange={(event) =>
              selectPoint(event.target.valueAsNumber, control)
            }
          />
        </label>
        <label>
          Control
          <select
            aria-label="Automation control"
            value={control}
            disabled={disabled || !bars}
            onChange={(event) =>
              selectPoint(
                bar,
                event.target.value as ArrangementAutomationControl,
              )
            }
          >
            <option value="volume">Volume</option>
            <option value="pan">Pan</option>
          </select>
        </label>
        <label>
          Value {Math.round(value * 100)}%
          <input
            type="range"
            aria-label="Automation value"
            value={value}
            min={control === "volume" ? 0 : -1}
            max="1"
            step="0.01"
            disabled={disabled || !bars}
            onChange={(event) => setValue(event.target.valueAsNumber)}
          />
        </label>
        <button
          disabled={
            disabled ||
            !Number.isInteger(bar) ||
            bar < 1 ||
            bar > bars ||
            (full && !existing)
          }
          onClick={() =>
            onChange(
              [
                ...points.filter((point) => point !== existing),
                { bar, control, value },
              ].sort((a, b) => a.bar - b.bar),
            )
          }
        >
          {existing ? "Update point" : "Add point"}
        </button>
      </div>
      <AutomationTimeline
        points={points}
        bars={bars}
        mode={mode}
        disabled={disabled}
        selected={existing}
        onSelect={(point) => selectPoint(point.bar, point.control)}
        onEdit={(previous, next) => {
          const updated = points.filter((entry) => entry !== previous);
          if (next) updated.push(next);
          if (!onChange(updated.sort((a, b) => a.bar - b.bar))) return false;
          if (next) {
            setBar(next.bar);
            setControl(next.control);
            setValue(next.value);
          }
          return true;
        }}
      />
      {points.length > 0 && (
        <ul className="arrangement-list" aria-label="Automation points">
          {points.map((point) => (
            <li key={`${point.bar}:${point.control}`}>
              <button
                disabled={disabled}
                onClick={() => selectPoint(point.bar, point.control)}
              >
                Bar {point.bar} ·{" "}
                {point.control === "volume" ? "Volume" : "Pan"}{" "}
                {Math.round(point.value * 100)}%
              </button>
              <button
                disabled={disabled}
                aria-label={`Remove ${point.control} at bar ${point.bar}`}
                onClick={() =>
                  onChange(points.filter((entry) => entry !== point))
                }
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
