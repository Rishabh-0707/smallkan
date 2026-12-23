import { voices } from "./pattern";

export interface MidiPadBinding {
  channel: number;
  note: number;
}

export function sameMidiBinding(
  binding: MidiPadBinding | null,
  input: MidiPadBinding,
) {
  return binding?.channel === input.channel && binding.note === input.note;
}

export function normalizeMidiPadMappings(
  value: unknown,
): (MidiPadBinding | null)[] {
  const saved: unknown[] = Array.isArray(value) ? value : [];
  const bindings: (MidiPadBinding | null)[] = [];
  for (let pad = 0; pad < voices.length; pad++) {
    const item = saved[pad] as Partial<MidiPadBinding> | null | undefined;
    const channel = item?.channel;
    const note = item?.note;
    const binding =
      typeof channel === "number" &&
      Number.isInteger(channel) &&
      channel >= 0 &&
      channel < 16 &&
      typeof note === "number" &&
      Number.isInteger(note) &&
      note >= 0 &&
      note < 128
        ? { channel, note }
        : null;
    bindings.push(
      binding &&
        !bindings.some((existing) => sameMidiBinding(existing, binding))
        ? binding
        : null,
    );
  }
  return bindings;
}

export function midiPadFor(
  bindings: readonly (MidiPadBinding | null)[],
  input: MidiPadBinding,
) {
  const learned = bindings.findIndex((binding) =>
    sameMidiBinding(binding, input),
  );
  if (learned >= 0) return learned;
  const fallback = input.note - 36;
  return fallback >= 0 && fallback < voices.length && !bindings[fallback]
    ? fallback
    : -1;
}
