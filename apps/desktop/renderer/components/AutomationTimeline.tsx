import { useEffect, useId, useMemo, useRef, useState } from "react";
import { maxArrangementAutomationPoints } from "../../../../packages/beat-engine/arrangement-automation";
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
  onEdit: (
    previous: ArrangementAutomationPoint | null,
    next: ArrangementAutomationPoint | null,
  ) => boolean;
};

type PointDrag = {
  pointer: number;
  point: ArrangementAutomationPoint;
  x: number;
  y: number;
  left: number;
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

function roundedValue(control: ArrangementAutomationControl, value: number) {
  return Math.min(
    1,
    Math.max(control === "volume" ? 0 : -1, Math.round(value * 100) / 100),
  );
}

function positionForDrag(
  gesture: PointDrag,
  plot: DOMRect,
  position: { x: number; y: number },
  bars: number,
) {
  const { point } = gesture;
  const dx = position.x - gesture.x;
  const dy = position.y - gesture.y;
  const scroll = gesture.left - plot.left;
  return {
    ...point,
    bar: Math.min(
      bars,
      Math.max(
        1,
        point.bar +
          Math.round(
            (((Math.abs(dx) >= 3 ? dx : 0) + scroll) * bars) / plot.width,
          ),
      ),
    ),
    value:
      Math.abs(dy) < 3
        ? point.value
        : roundedValue(
            point.control,
            point.value -
              (dy / plot.height) * (point.control === "volume" ? 1 : 2),
          ),
  };
}

function AutomationLane({
  points,
  mode,
  bars,
  disabled,
  selected,
  onSelect,
  onEdit,
  control,
}: LaneProps & {
  control: ArrangementAutomationControl;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const focusBar = useRef<number | "lane" | null>(null);
  const emptyPress = useRef(false);
  const pointer = useRef({ x: 0, y: 0 });
  const activeDrag = useRef<PointDrag | null>(null);
  const [drag, setDrag] = useState<PointDrag | null>(null);
  const [preview, setPreview] = useState<ArrangementAutomationPoint | null>(
    null,
  );
  const [notice, setNotice] = useState("");
  const selectedInLane =
    selected?.control === control && selected.bar <= bars
      ? selected
      : undefined;
  const label = control === "volume" ? "Volume" : "Pan";
  const visible = useMemo(
    () =>
      points.filter((point) => point.control === control && point.bar <= bars),
    [points, control, bars],
  );
  const destination =
    preview &&
    !visible.some((point) => point !== drag?.point && point.bar === preview.bar)
      ? preview
      : null;
  const source = drag?.point;
  const chart = useMemo(
    () =>
      visible
        .map((point) => (point === source && destination ? destination : point))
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
      const pixelsWide = Math.ceil(width * density);
      const pixelsHigh = Math.ceil(height * density);
      if (surface.width !== pixelsWide) surface.width = pixelsWide;
      if (surface.height !== pixelsHigh) surface.height = pixelsHigh;
      const pencil = surface.getContext("2d");
      if (!pencil) return;
      pencil.setTransform(density, 0, 0, density, 0, 0);
      pencil.clearRect(0, 0, pixelsWide / density, pixelsHigh / density);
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
    if (focusBar.current === "lane") lane.current?.focus();
    else
      lane.current
        ?.querySelector<HTMLButtonElement>(`[data-bar="${focusBar.current}"]`)
        ?.focus();
    focusBar.current = null;
  }, [points]);

  useEffect(() => {
    const scroller = lane.current?.closest<HTMLElement>(".automation-scroll");
    if (!drag || !scroller || scroller.scrollWidth <= scroller.clientWidth)
      return;
    let frame: number;
    const tick = () => {
      const bounds = scroller.getBoundingClientRect();
      const dx = pointer.current.x - drag.x;
      const left = pointer.current.x - bounds.left;
      const right = bounds.right - pointer.current.x;
      const previous = scroller.scrollLeft;
      if (dx <= -3 && left < 32)
        scroller.scrollLeft -= Math.min(22, (32 - left) / 3);
      else if (dx >= 3 && right < 32)
        scroller.scrollLeft += Math.min(22, (32 - right) / 3);
      const plot = lane.current?.getBoundingClientRect();
      if (plot?.width && plot.height && previous !== scroller.scrollLeft)
        setPreview(positionForDrag(drag, plot, pointer.current, bars));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [bars, drag]);

  function move(
    point: ArrangementAutomationPoint,
    next: ArrangementAutomationPoint,
  ) {
    if (
      (next.bar === point.bar && next.value === point.value) ||
      next.bar < 1 ||
      next.bar > bars
    )
      return;
    if (visible.some((other) => other !== point && other.bar === next.bar)) {
      setNotice(`${label} already has a point at bar ${next.bar}.`);
      return;
    }
    if (onEdit(point, next)) focusBar.current = next.bar;
  }
  function remove(point: ArrangementAutomationPoint) {
    if (!onEdit(point, null)) return;
    setNotice("");
    const next =
      visible.find((candidate) => candidate.bar > point.bar) ??
      visible.findLast((candidate) => candidate.bar < point.bar);
    focusBar.current = next?.bar ?? "lane";
  }
  function clearDrag() {
    activeDrag.current = null;
    setDrag(null);
    setPreview(null);
  }

  return (
    <div
      className={`automation-lane automation-${control}`}
      role="group"
      aria-label={`${label} automation lane`}
    >
      <div className="row automation-lane-label">
        <b>{label}</b>
        <button
          className="automation-delete"
          disabled={disabled || !selectedInLane}
          style={{ visibility: selectedInLane ? "visible" : "hidden" }}
          onClick={() => {
            if (selectedInLane) remove(selectedInLane);
          }}
          aria-label={`Delete selected ${control} point`}
        >
          Delete point
        </button>
      </div>
      <div
        className="automation-plot"
        ref={lane}
        tabIndex={-1}
        aria-disabled={disabled}
        style={{ backgroundSize: `${100 / bars}% 100%, 100% 100%` }}
        onPointerDown={(event) => {
          emptyPress.current =
            event.target === event.currentTarget && event.button === 0;
        }}
        onClick={(event) => {
          if (
            disabled ||
            !emptyPress.current ||
            event.target !== event.currentTarget
          )
            return;
          emptyPress.current = false;
          const bar = nearestBar(lane.current, event.clientX, bars);
          const point = visible.find((candidate) => candidate.bar === bar);
          setNotice("");
          if (point) {
            onSelect(point);
            lane.current
              ?.querySelector<HTMLButtonElement>(`[data-bar="${bar}"]`)
              ?.focus();
          } else if (points.length >= maxArrangementAutomationPoints)
            setNotice("This track has 64 automation points.");
          else {
            const plot = event.currentTarget.getBoundingClientRect();
            const ratio = (event.clientY - plot.top) / plot.height;
            const value = roundedValue(
              control,
              1 - ratio * (control === "volume" ? 1 : 2),
            );
            if (onEdit(null, { bar, control, value })) focusBar.current = bar;
          }
        }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {visible.map((point) => {
          const shown = point === source && destination ? destination : point;
          return (
            <button
              key={point.bar}
              className="automation-marker"
              data-bar={point.bar}
              style={{
                left: `${x(shown.bar) * 100}%`,
                top: `${verticalPosition(control, shown.value) * 100}%`,
              }}
              aria-label={`${label} point at bar ${point.bar}`}
              aria-pressed={selected === point}
              title={`${label} ${Math.round(shown.value * 100)}% · Bar ${shown.bar}`}
              disabled={disabled}
              onClick={(event) => {
                if (event.detail === 0) onSelect(point);
              }}
              onPointerDown={(event) => {
                if (event.button !== 0 || !event.isPrimary) return;
                const plot = lane.current?.getBoundingClientRect();
                if (!plot?.width || !plot.height) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                const { clientX: x, clientY: y } = event;
                pointer.current = { x, y };
                setNotice("");
                onSelect(point);
                const gesture = {
                  pointer: event.pointerId,
                  point,
                  x,
                  y,
                  left: plot.left,
                };
                activeDrag.current = gesture;
                setDrag(gesture);
              }}
              onPointerMove={(event) => {
                const gesture = activeDrag.current;
                if (gesture?.pointer !== event.pointerId) return;
                pointer.current = { x: event.clientX, y: event.clientY };
                const plot = lane.current?.getBoundingClientRect();
                if (plot?.width && plot.height)
                  setPreview(
                    positionForDrag(gesture, plot, pointer.current, bars),
                  );
              }}
              onPointerUp={(event) => {
                const gesture = activeDrag.current;
                if (gesture?.pointer !== event.pointerId) return;
                clearDrag();
                const plot = lane.current?.getBoundingClientRect();
                if (plot?.width && plot.height)
                  move(
                    point,
                    positionForDrag(
                      gesture,
                      plot,
                      { x: event.clientX, y: event.clientY },
                      bars,
                    ),
                  );
              }}
              onLostPointerCapture={clearDrag}
              onKeyDown={(event) => {
                const { key } = event;
                if (
                  ![
                    "Delete",
                    "Backspace",
                    "ArrowLeft",
                    "ArrowRight",
                    "ArrowUp",
                    "ArrowDown",
                  ].includes(key)
                )
                  return;
                event.preventDefault();
                setNotice("");
                if (key === "Delete" || key === "Backspace") remove(point);
                else if (key === "ArrowLeft" || key === "ArrowRight")
                  move(point, {
                    ...point,
                    bar: point.bar + (key === "ArrowLeft" ? -1 : 1),
                  });
                else
                  move(point, {
                    ...point,
                    value: roundedValue(
                      control,
                      point.value + (key === "ArrowUp" ? 0.01 : -0.01),
                    ),
                  });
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
        Click a lane to add a point. Drag or use the arrow keys to edit it, and
        press Delete to remove it.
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
