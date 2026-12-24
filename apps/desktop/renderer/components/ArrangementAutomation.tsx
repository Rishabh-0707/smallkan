import { useLayoutEffect, useRef, useState } from "react";
import { AutomationTimeline } from "./AutomationTimeline";
import {
  maxArrangementAutomationPoints,
  type ArrangementAutomationControl,
  type ArrangementAutomationMode,
  type ArrangementAutomationPoint,
} from "../../../../packages/beat-engine/arrangement-automation";

export type AutomationChange = {
  before: ArrangementAutomationPoint | null;
  after: ArrangementAutomationPoint | null;
};

export function ArrangementAutomation({
  points,
  mode,
  bars,
  disabled,
  onEdit,
  onModeChange,
  canUndo,
  canRedo,
  onReplay,
}: {
  points: ArrangementAutomationPoint[];
  mode: ArrangementAutomationMode;
  bars: number;
  disabled: boolean;
  onEdit: (change: AutomationChange) => boolean;
  onModeChange: (mode: ArrangementAutomationMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onReplay: (direction: "undo" | "redo") => AutomationChange | undefined;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const transferFocus = useRef<AutomationChange | null>(null);
  const [bar, setBar] = useState(1);
  const [control, setControl] =
    useState<ArrangementAutomationControl>("volume");
  const [value, setValue] = useState(1);
  const existing = points.find(
    (point) => point.bar === bar && point.control === control,
  );
  const full = points.length >= maxArrangementAutomationPoints;

  useLayoutEffect(() => {
    const change = transferFocus.current;
    if (!change) return;
    transferFocus.current = null;
    const point = change.after;
    const marker =
      point &&
      editor.current?.querySelector<HTMLButtonElement>(
        `.automation-${point.control} [data-bar="${point.bar}"]`,
      );
    (marker || editor.current)?.focus({ preventScroll: true });
  }, [points]);

  function showPoint(point: ArrangementAutomationPoint) {
    setBar(point.bar);
    setControl(point.control);
    setValue(point.value);
  }

  function replay(direction: "undo" | "redo") {
    if (disabled) return;
    const change = onReplay(direction);
    if (!change) return;
    if (change.after) showPoint(change.after);
    else if (change.before) {
      const { bar, control } = change.before;
      showPoint({ bar, control, value: control === "volume" ? 1 : 0 });
    }
    transferFocus.current = change;
  }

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
    <div
      role="group"
      aria-label="Track automation"
      tabIndex={-1}
      ref={editor}
      onKeyDown={(event) => {
        if (
          disabled ||
          event.altKey ||
          event.nativeEvent.isComposing ||
          !(event.ctrlKey || event.metaKey) ||
          (event.target instanceof HTMLElement &&
            event.target.closest(
              'input:not([type="range"]), textarea, [contenteditable="true"]',
            ))
        )
          return;
        const key = event.key.toLowerCase();
        if (key !== "z" && !(event.ctrlKey && !event.shiftKey && key === "y"))
          return;
        event.preventDefault();
        event.stopPropagation();
        replay(key === "y" || event.shiftKey ? "redo" : "undo");
      }}
    >
      <h3>Track automation</h3>
      <div className="row">
        <button
          disabled={disabled || !canUndo}
          aria-keyshortcuts="Control+Z Meta+Z"
          onClick={() => replay("undo")}
        >
          Undo automation
        </button>
        <button
          disabled={disabled || !canRedo}
          aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y"
          onClick={() => replay("redo")}
        >
          Redo automation
        </button>
      </div>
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
            onEdit({ before: existing ?? null, after: { bar, control, value } })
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
          if (!onEdit({ before: previous, after: next })) return false;
          if (next) showPoint(next);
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
                onClick={() => onEdit({ before: point, after: null })}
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
