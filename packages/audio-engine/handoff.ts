import { crossGains } from "./math";
export function handoffPlan(now: number, end: number, seconds: number) {
  if (
    ![now, end, seconds].every(Number.isFinite) ||
    seconds < 0 ||
    seconds > 8 ||
    end - now < 0.15
  )
    throw Error("Insufficient handoff scheduling lead");
  const duration = Math.min(seconds, Math.max(0, end - now - 0.1));
  return { start: end - duration, end, duration };
}
export function handoffCurves(from: "A" | "B") {
  const a = new Float32Array(129),
    b = new Float32Array(129);
  for (let i = 0; i < a.length; i++) {
    const g = crossGains(from === "A" ? i / 128 : 1 - i / 128);
    a[i] = g[0];
    b[i] = g[1];
  }
  return { A: a, B: b };
}
