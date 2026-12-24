export type ArrangementAutomationControl = "volume" | "pan";
export type ArrangementAutomationPoint = {
  bar: number;
  control: ArrangementAutomationControl;
  value: number;
};

export const maxArrangementAutomationPoints = 64;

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
) {
  const mix = { volume: 1, pan: 0 };
  for (const { bar: start, control, value } of points) {
    if (start > bar) break;
    mix[control] = value;
  }
  return mix;
}
