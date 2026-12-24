import { voices } from "./pattern";
import { normalizeMidiOffset } from "./midi-latency";

export interface MidiPadBinding {
  channel: number;
  note: number;
}
export interface MidiController {
  id: string;
  name: string;
}
export interface MidiControllerProfile extends MidiController {
  bindings: (MidiPadBinding | null)[];
  deckBindings: (MidiPadBinding | null)[];
  inputOffsetMs: number;
}
export const MIDI_DECK_TARGETS = [
  { name: "Deck A Play", type: "play", id: "A" },
  { name: "Deck A Cue", type: "cue", id: "A" },
  { name: "Deck A Sync", type: "sync", id: "A" },
  { name: "Deck B Play", type: "play", id: "B" },
  { name: "Deck B Cue", type: "cue", id: "B" },
  { name: "Deck B Sync", type: "sync", id: "B" },
  { name: "Crossfader", type: "cross" },
  // Keep the first seven slots stable for existing controller profiles.
  ...(["A", "B"] as const).flatMap((id) => [
    ...(["volume", "low", "mid", "high"] as const).map((control) => ({
      name: `Deck ${id} ${control[0].toUpperCase() + control.slice(1)}${control === "volume" ? "" : " EQ"}`,
      type: "control" as const,
      id,
      control,
    })),
    ...[0, 1, 2, 3].map((value) => ({
      name: `Deck ${id} Hot Cue ${value + 1}`,
      type: "hot" as const,
      id,
      value,
    })),
    { name: `Deck ${id} Loop`, type: "loopToggle" as const, id },
  ]),
] as const;
export function midiTargetUsesCC(index: number) {
  const type = MIDI_DECK_TARGETS[index]?.type;
  return type === "cross" || type === "control";
}
export const MIDI_PROFILE_LIMIT = 32;
export const MIDI_MAPPING_FILE_LIMIT = 16 * 1024;

export function loadMidiProfiles(
  saved: unknown,
  legacy: unknown,
): MidiControllerProfile[] {
  const profiles: MidiControllerProfile[] = [
    {
      id: "",
      name: "Default",
      bindings: normalizeMidiPadMappings(legacy),
      deckBindings: normalizeMidiDeckMappings(null, []),
      inputOffsetMs: 0,
    },
  ];
  if (!Array.isArray(saved)) return profiles;
  for (const entry of saved.slice(0, MIDI_PROFILE_LIMIT + 1)) {
    if (
      !entry ||
      typeof entry.id !== "string" ||
      entry.id.length > 320 ||
      typeof entry.name !== "string" ||
      !entry.name ||
      entry.name.length > 160
    )
      continue;
    const bindings = normalizeMidiPadMappings(entry.bindings);
    const deckBindings = normalizeMidiDeckMappings(
      entry.deckBindings,
      bindings,
    );
    if (entry.id === "")
      profiles[0] = {
        id: "",
        name: "Default",
        bindings,
        deckBindings,
        inputOffsetMs: 0,
      };
    else if (
      profiles.length <= MIDI_PROFILE_LIMIT &&
      !profiles.some(({ id }) => id === entry.id)
    ) {
      profiles.push({
        id: entry.id,
        name: entry.name,
        bindings,
        deckBindings,
        inputOffsetMs: normalizeMidiOffset(entry.inputOffsetMs),
      });
    }
  }
  return profiles;
}

type MidiMappings = Pick<MidiControllerProfile, "bindings" | "deckBindings">;

export function encodeMidiMapping({ bindings, deckBindings }: MidiMappings) {
  return JSON.stringify(
    { format: "smallkan-midi-profile", version: 2, bindings, deckBindings },
    null,
    2,
  );
}

export function decodeMidiMapping(
  text: string,
  existingDeckBindings = normalizeMidiDeckMappings(null, []),
): MidiMappings {
  if (text.length > MIDI_MAPPING_FILE_LIMIT)
    throw Error("MIDI mapping file is too large");
  const data = JSON.parse(text);
  const legacy = data?.format === "smallkan-midi-pads" && data.version === 1;
  const complete =
    data?.format === "smallkan-midi-profile" && data.version === 2;
  if (
    (!legacy && !complete) ||
    !Array.isArray(data.bindings) ||
    data.bindings.length !== voices.length
  )
    throw Error("Invalid Smallkan MIDI mapping");
  const bindings = normalizeMidiPadMappings(data.bindings);
  if (
    bindings.some(
      (binding, index) => binding === null && data.bindings[index] !== null,
    )
  )
    throw Error("Invalid or duplicate MIDI binding");
  const controls = legacy ? existingDeckBindings : data.deckBindings;
  if (!Array.isArray(controls) || controls.length !== MIDI_DECK_TARGETS.length)
    throw Error("Invalid Smallkan deck and mixer mappings");
  const deckBindings = normalizeMidiDeckMappings(controls, bindings);
  if (
    deckBindings.some((binding, i) => binding === null && controls[i] !== null)
  )
    throw Error("Invalid, duplicate or conflicting MIDI binding");
  return { bindings, deckBindings };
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
  return normalizeBindings(value, voices.length);
}

export function normalizeMidiDeckMappings(
  value: unknown,
  padBindings: readonly (MidiPadBinding | null)[],
): (MidiPadBinding | null)[] {
  const saved: unknown[] = Array.isArray(value) ? value : [];
  const notes = [...padBindings];
  const controllers: (MidiPadBinding | null)[] = [];
  return MIDI_DECK_TARGETS.map((_target, index) => {
    const occupied = midiTargetUsesCC(index) ? controllers : notes;
    const [binding] = normalizeBindings([saved[index]], 1, occupied);
    if (binding) occupied.push(binding);
    return binding;
  });
}

function normalizeBindings(
  value: unknown,
  length: number,
  occupied: readonly (MidiPadBinding | null)[] = [],
): (MidiPadBinding | null)[] {
  const saved: unknown[] = Array.isArray(value) ? value : [];
  const bindings: (MidiPadBinding | null)[] = [];
  for (let pad = 0; pad < length; pad++) {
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
        !occupied.some((existing) => sameMidiBinding(existing, binding)) &&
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
