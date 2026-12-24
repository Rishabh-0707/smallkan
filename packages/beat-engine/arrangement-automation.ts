export type ArrangementAutomationControl = "volume" | "pan";
export type ArrangementAutomationMode = "step" | "linear";
export type ArrangementAutomationPoint = {
  bar: number;
  control: ArrangementAutomationControl;
  value: number;
};

export const maxArrangementAutomationPoints = 64;

export function readArrangementAutomationMode(
  value: unknown,
): ArrangementAutomationMode {
  return value === "linear" ? "linear" : "step";
}

export function readArrangementAutomation(saved: unknown, maxBar: number) {
  const points = new Map<string, ArrangementAutomationPoint>();
  if (!Array.isArray(saved)) return [];
  for (const item of saved.slice(0, maxArrangementAutomationPoints)) {
    if (!item || typeof item !== "object") continue;
    const { bar, control, value } = item as Partial<ArrangementAutomationPoint>;
    if (
      typeof bar !== "number" ||
      !Number.isInteger(bar) ||
      bar < 1 ||
      bar > maxBar ||
      (control !== "volume" && control !== "pan") ||
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < (control === "volume" ? 0 : -1) ||
      value > 1
    )
      continue;
    points.set(`${bar}:${control}`, { bar, control, value });
  }
  return [...points.values()].sort((a, b) => a.bar - b.bar);
}

export function arrangementAutomationAt(
  points: readonly ArrangementAutomationPoint[],
  bar: number,
  mode: ArrangementAutomationMode = "step",
  before = false,
) {
  const mix = { volume: 1, pan: 0 };
  for (const control of ["volume", "pan"] as const) {
    let previous: ArrangementAutomationPoint | undefined;
    for (const point of points) {
      if (point.control !== control) continue;
      if (point.bar > bar || (before && point.bar === bar)) {
        if (mode === "linear" && previous) {
          const fraction = (bar - previous.bar) / (point.bar - previous.bar);
          mix[control] += (point.value - mix[control]) * fraction;
        }
        break;
      }
      previous = point;
      mix[control] = point.value;
    }
  }
  return mix;
}
