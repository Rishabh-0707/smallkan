export const deckLowShelfHz = 250;

export function scheduleBlendBassCut(
  gain: AudioParam,
  baseline: number,
  cutDb: number,
  start: number,
  end: number,
) {
  const target = baseline - cutDb;
  const attack = Math.min(0.08, (end - start) / 8);
  const release = Math.min(0.3, (end - start) / 4);
  gain.setValueAtTime(baseline, start);
  gain.linearRampToValueAtTime(target, start + attack);
  gain.setValueAtTime(target, end - release);
  gain.linearRampToValueAtTime(baseline, end);
}
