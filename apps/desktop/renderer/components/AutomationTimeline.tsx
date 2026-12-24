import { useEffect, useId, useMemo, useRef, useState } from "react";
import type {
  ArrangementAutomationControl,
  ArrangementAutomationMode,
  ArrangementAutomationPoint,
} from "../../../../packages/beat-engine/arrangement-automation";

type LaneProps = {
  points: ArrangementAutomationPoint[];
  mode: ArrangementAutomationMode;
  bars: number;
  disabled: boolean;
  selected: ArrangementAutomationPoint | undefined;
  onSelect: (point: ArrangementAutomationPoint) => void;
  onMove: (point: ArrangementAutomationPoint, bar: number) => boolean;
};

function verticalPosition(
  control: ArrangementAutomationControl,
  value: number,
) {
  return control === "volume" ? 1 - value : (1 - value) / 2;
}

function nearestBar(
  plot: HTMLDivElement | null,
  clientX: number,
  bars: number,
) {
  const rect = plot?.getBoundingClientRect();
  if (!rect?.width) return 1;
  return Math.min(
    bars,
    Math.max(1, Math.round(((clientX - rect.left) * bars) / rect.width) + 1),
  );
}

function AutomationLane({
  points,
  mode,
  bars,
  disabled,
  selected,
  onSelect,
  onMove,
  control,
}: LaneProps & {
  control: ArrangementAutomationControl;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const focusBar = useRef<number | null>(null);
  const dragX = useRef(0);
  const [drag, setDrag] = useState<{
    pointer: number;
    from: number;
    to: number;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const label = control === "volume" ? "Volume" : "Pan";
  const visible = useMemo(
    () =>
      points.filter((point) => point.control === control && point.bar <= bars),
    [points, control, bars],
  );
  const destination =
    drag && !visible.some((point) => point.bar === drag.to)
      ? drag.to
      : undefined;
  const source = drag?.from;
  const chart = useMemo(
    () =>
      visible
        .map((point) =>
          point.bar === source && destination !== undefined
            ? { ...point, bar: destination }
            : point,
        )
        .sort((a, b) => a.bar - b.bar),
    [visible, source, destination],
  );
  const x = (bar: number) => (bar - 1) / bars;

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const draw = () => {
      const width = surface.clientWidth;
      const height = surface.clientHeight;
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio, 2, 16384 / width);
      surface.width = Math.ceil(width * density);
      surface.height = Math.ceil(height * density);
      const pencil = surface.getContext("2d");
      if (!pencil) return;
      pencil.scale(density, density);
      pencil.strokeStyle = getComputedStyle(surface).color;
      pencil.lineWidth = 2;
      const ordinate = (value: number) =>
        Math.min(
          height - 1,
          Math.max(1, verticalPosition(control, value) * height),
        );
      let previous = control === "volume" ? 1 : 0;
      pencil.beginPath();
      pencil.moveTo(0, ordinate(previous));
      chart.forEach((point, index) => {
        const at = ((point.bar - 1) * width) / bars;
        if (mode === "step" || index === 0)
          pencil.lineTo(at, ordinate(previous));
        pencil.lineTo(at, ordinate(point.value));
        previous = point.value;
      });
      pencil.lineTo(width, ordinate(previous));
      pencil.stroke();
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(surface);
    return () => observer.disconnect();
  }, [chart, bars, control, mode]);

  useEffect(() => {
    if (focusBar.current === null) return;
    lane.current
      ?.querySelector<HTMLButtonElement>(`[data-bar="${focusBar.current}"]`)
      ?.focus();
    focusBar.current = null;
  }, [points]);

  const pointer = drag?.pointer;
  useEffect(() => {
    const scroller = lane.current?.closest<HTMLElement>(".automation-scroll");
    if (
      pointer === undefined ||
      !scroller ||
      scroller.scrollWidth <= scroller.clientWidth
    )
      return;
    let frame: number;
    const tick = () => {
      const bounds = scroller.getBoundingClientRect();
      const left = dragX.current - bounds.left;
      const right = bounds.right - dragX.current;
      const previous = scroller.scrollLeft;
      if (left < 32) scroller.scrollLeft -= Math.min(22, (32 - left) / 3);
      else if (right < 32)
        scroller.scrollLeft += Math.min(22, (32 - right) / 3);
      if (previous !== scroller.scrollLeft) {
        const to = nearestBar(lane.current, dragX.current, bars);
        setDrag((current) =>
          current && current.to !== to ? { ...current, to } : current,
        );
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [bars, pointer]);

  function move(point: ArrangementAutomationPoint, to: number) {
    if (to === point.bar || to < 1 || to > bars) return;
    if (visible.some((other) => other.bar === to)) {
      setNotice(`${label} already has a point at bar ${to}.`);
      return;
    }
    if (onMove(point, to)) focusBar.current = to;
  }

  return (
    <div
      className={`automation-lane automation-${control}`}
      role="group"
      aria-label={`${label} automation lane`}
    >
      <b className="automation-lane-label">{label}</b>
      <div
        className="automation-plot"
        ref={lane}
        style={{ backgroundSize: `${100 / bars}% 100%, 100% 100%` }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {visible.map((point) => {
          const preview = point.bar === drag?.from ? destination : undefined;
          return (
            <button
              key={point.bar}
              className="automation-marker"
              data-bar={point.bar}
              style={{
                left: `${x(preview ?? point.bar) * 100}%`,
                top: `${verticalPosition(control, point.value) * 100}%`,
              }}
              aria-label={`${label} point at bar ${point.bar}`}
              aria-pressed={selected === point}
              title={`${label} ${Math.round(point.value * 100)}% · Bar ${preview ?? point.bar}`}
              disabled={disabled}
              onClick={(event) => {
                if (event.detail === 0) onSelect(point);
              }}
              onPointerDown={(event) => {
                if (event.button !== 0 || !event.isPrimary) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                dragX.current = event.clientX;
                setNotice("");
                onSelect(point);
                setDrag({
                  pointer: event.pointerId,
                  from: point.bar,
                  to: point.bar,
                });
              }}
              onPointerMove={(event) => {
                if (drag?.pointer !== event.pointerId) return;
                dragX.current = event.clientX;
                const to = nearestBar(lane.current, event.clientX, bars);
                if (to !== drag.to) setDrag({ ...drag, to });
              }}
              onPointerUp={(event) => {
                if (drag?.pointer !== event.pointerId) return;
                setDrag(null);
                move(point, nearestBar(lane.current, event.clientX, bars));
              }}
              onLostPointerCapture={() => setDrag(null)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
                  return;
                event.preventDefault();
                setNotice("");
                move(point, point.bar + (event.key === "ArrowLeft" ? -1 : 1));
              }}
            />
          );
        })}
      </div>
      {notice && <small role="status">{notice}</small>}
    </div>
  );
}

export function AutomationTimeline(props: LaneProps) {
  const help = useId();
  if (!props.bars) return null;
  return (
    <div
      className="automation-timeline"
      role="group"
      aria-label="Automation timeline"
      aria-describedby={help}
    >
      <small id={help}>
        Drag points or use the Left and Right arrow keys to move them across
        bars.
      </small>
      <div className="automation-scroll">
        <div
          className="automation-board"
          style={{ minWidth: Math.max(280, props.bars * 44) }}
        >
          <div className="automation-ruler" aria-hidden="true">
            {Array.from({ length: props.bars }, (_, i) => (
              <span key={i} style={{ left: `${(i * 100) / props.bars}%` }}>
                {i + 1}
              </span>
            ))}
          </div>
          <AutomationLane {...props} control="volume" />
          <AutomationLane {...props} control="pan" />
        </div>
      </div>
    </div>
  );
}
