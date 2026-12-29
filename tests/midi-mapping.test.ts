import { expect, it } from "vitest";
import {
  decodeMidiMapping,
  encodeMidiMapping,
  loadMidiProfiles,
  midiPadFor,
  MIDI_DECK_TARGETS,
  normalizeMidiDeckMappings,
  normalizeMidiPadMappings,
} from "../packages/beat-engine/midi-mapping";

it("preserves legacy mappings in the Default profile", () => {
  const legacy = [{ note: 69, channel: 0 }];
  const profiles = loadMidiProfiles(null, legacy);
  expect(profiles[0].id).toBe("");
  expect(profiles[0].bindings[0]).toEqual(legacy[0]);
  expect(loadMidiProfiles(profiles, [{ note: 2, channel: 1 }])).toEqual(
    profiles,
  );
  expect(profiles[0].deckBindings).toEqual(
    Array(MIDI_DECK_TARGETS.length).fill(null),
  );
});

it("keeps transport notes and crossfader CC distinct in saved controller profiles", () => {
  const binding = { channel: 2, note: 40 };
  const deckBindings = Array(7).fill(null);
  deckBindings[0] = binding;
  deckBindings[1] = { channel: 2, note: 41 };
  deckBindings[2] = deckBindings[1];
  deckBindings[6] = binding; // Legacy crossfader slot.
  deckBindings[7] = binding; // Duplicate CC assignment for deck volume.
  const profiles = loadMidiProfiles(
    [{ id: "device", name: "Device", bindings: [binding], deckBindings }],
    null,
  );
  expect(profiles[1].deckBindings.slice(0, 8)).toEqual([
    null,
    deckBindings[1],
    null,
    null,
    null,
    null,
    binding,
    null,
  ]);
});
it("round-trips portable MIDI mapping files and rejects invalid or duplicate notes", () => {
  const bindings = normalizeMidiPadMappings([{ note: 72, channel: 3 }]);
  const deckBindings = normalizeMidiDeckMappings(null, []);
  deckBindings[0] = { note: 84, channel: 4 };
  deckBindings[6] = { note: 72, channel: 3 }; // Same number as a pad, in the CC namespace.
  const original = { bindings, deckBindings };
  const encoded = encodeMidiMapping(original);
  const previous = normalizeMidiDeckMappings(null, []);
  previous[1] = { note: 85, channel: 4 };
  expect(decodeMidiMapping(encoded, previous)).toEqual(original);
  const invalid = JSON.parse(encoded);
  invalid.bindings[1] = { ...invalid.bindings[0] };
  expect(() => decodeMidiMapping(JSON.stringify(invalid))).toThrow();
  invalid.bindings[1] = null;
  invalid.deckBindings[0] = { ...invalid.bindings[0] };
  expect(() => decodeMidiMapping(JSON.stringify(invalid))).toThrow();
  invalid.deckBindings[0] = null;
  invalid.deckBindings[6] = { note: 128, channel: 0 };
  expect(() => decodeMidiMapping(JSON.stringify(invalid))).toThrow();
  invalid.deckBindings[6] = null;
  invalid.version = 99;
  expect(() => decodeMidiMapping(JSON.stringify(invalid))).toThrow();
  expect(() => decodeMidiMapping(" ".repeat(16 * 1024 + 1))).toThrow();
});

it("imports legacy pad files without changing controls and rejects transport conflicts", () => {
  const bindings = normalizeMidiPadMappings([{ note: 72, channel: 3 }]);
  const file = { format: "smallkan-midi-pads", version: 1, bindings };
  const deckBindings = normalizeMidiDeckMappings(null, []);
  deckBindings[0] = { note: 84, channel: 3 };
  expect(decodeMidiMapping(JSON.stringify(file), deckBindings)).toEqual({
    bindings,
    deckBindings,
  });
  file.bindings[0] = deckBindings[0];
  expect(() => decodeMidiMapping(JSON.stringify(file), deckBindings)).toThrow();
  expect(deckBindings[0]).toEqual({ note: 84, channel: 3 });
});
it("keeps legacy defaults and gives learned note-channel bindings priority", () => {
  const bindings = normalizeMidiPadMappings([{ note: 51, channel: 9 }]);
  expect(midiPadFor(bindings, { note: 51, channel: 9 })).toBe(0);
  expect(midiPadFor(bindings, { note: 51, channel: 8 })).toBe(15);
  expect(midiPadFor(bindings, { note: 36, channel: 0 })).toBe(-1);
  expect(
    midiPadFor(normalizeMidiPadMappings(null), { note: 36, channel: 0 }),
  ).toBe(0);
});

it("discards invalid saved bindings and duplicate assignments", () => {
  const binding = { note: 127, channel: 15 };
  const result = normalizeMidiPadMappings([
    binding,
    binding,
    { note: 128, channel: 0 },
    { note: 60, channel: 16 },
    { note: 59.5, channel: 0 },
  ]);
  expect(result).toHaveLength(16);
  expect(result[0]).toEqual(binding);
  expect(result.slice(1)).toEqual(Array(15).fill(null));
});

it("round-trips live clip and named scene targets without claiming existing note bindings", () => {
  const bindings = normalizeMidiPadMappings([{ channel: 3, note: 72 }]);
  const deckBindings = normalizeMidiDeckMappings(null, bindings);
  deckBindings[0] = { channel: 3, note: 84 };
  deckBindings[6] = { channel: 3, note: 101 };
  const performanceBindings = [
    { target: "clip-launch:15", binding: { channel: 3, note: 101 } },
    { target: "clip-stop:15", binding: { channel: 3, note: 102 } },
    { target: "scene:encore: second set", binding: { channel: 3, note: 103 } },
  ] as const;
  const mappings = {
    bindings,
    deckBindings,
    performanceBindings: [...performanceBindings],
  };
  expect(decodeMidiMapping(encodeMidiMapping(mappings))).toEqual(mappings);
  expect(
    decodeMidiMapping(
      encodeMidiMapping({ bindings, deckBindings }),
      [],
      [...performanceBindings],
    ),
  ).toEqual(mappings);
  expect(
    decodeMidiMapping(
      encodeMidiMapping({ ...mappings, performanceBindings: [] }),
      [],
      [...performanceBindings],
    ),
  ).toEqual({ bindings, deckBindings });
  for (const invalid of [
    { target: "clip-launch:16", binding: { channel: 3, note: 110 } },
    { target: "clip-launch:15", binding: { channel: 3, note: 110 } },
    { target: "scene:other", binding: { channel: 3, note: 84 } },
    { target: "scene:other", binding: { channel: 3, note: 72 } },
    { target: "scene:other", binding: { channel: 3, note: 103 } },
  ] as const) {
    const json = encodeMidiMapping({
      ...mappings,
      performanceBindings: [...performanceBindings, invalid],
    });
    expect(() => decodeMidiMapping(json)).toThrow();
  }
});
