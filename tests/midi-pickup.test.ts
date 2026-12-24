import { expect, it } from "vitest";
import { midiPickup } from "../packages/beat-engine/midi-pickup";

it("waits for a match or crossing, then follows the hardware", () => {
  const waiting = midiPickup(undefined, 0.5, 0.1, 1 / 127);
  expect(waiting.captured).toBe(false);
  const caught = midiPickup(waiting, 0.5, 0.6, 1 / 127);
  expect(caught).toMatchObject({ captured: true, observed: 0.6 });
  expect(midiPickup(caught, 0.6, 0.9, 1 / 127).observed).toBe(0.9);
});

it("requires pickup again after an on-screen edit or another control change", () => {
  const caught = midiPickup(undefined, 0, 0, 0);
  const waiting = midiPickup(caught, 6, -4, 0);
  expect(waiting).toMatchObject({ captured: false, observed: 6 });
  expect(midiPickup(waiting, 6, 6, 0).captured).toBe(true);
});
