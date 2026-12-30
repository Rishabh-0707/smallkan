import { sameMidiBinding, type MidiPerformanceBinding } from "./midi-mapping";

export function dispatchMidiPerformance(
  data: ArrayLike<number>,
  mappings: readonly MidiPerformanceBinding[] | undefined,
  actions: {
    launchClip(voice: number, oneShot: boolean): void;
    stopClip(voice: number): void;
    launchScene(key: string): void;
  },
) {
  if (data.length !== 3 || (data[0] & 0xf0) !== 0x90 || !data[2]) return false;
  const input = { channel: data[0] & 0x0f, note: data[1] };
  const match = mappings?.find(({ binding }) => sameMidiBinding(binding, input));
  if (!match) return false;
  const separator = match.target.indexOf(":");
  const kind = match.target.slice(0, separator);
  const target = match.target.slice(separator + 1);
  if (kind === "clip-stop") actions.stopClip(Number(target));
  else if (kind === "scene") actions.launchScene(target);
  else actions.launchClip(Number(target), kind === "clip-shot");
  return true;
}
