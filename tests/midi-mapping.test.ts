import { expect, it } from "vitest";
import {
  midiPadFor,
  normalizeMidiPadMappings,
} from "../packages/beat-engine/midi-mapping";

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
