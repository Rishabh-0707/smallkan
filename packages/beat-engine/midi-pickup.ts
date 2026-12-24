export interface MidiPickupState {
  observed: number;
  position: number;
  captured: boolean;
}

export function midiPickup(
  previous: MidiPickupState | undefined,
  current: number,
  position: number,
  tolerance: number,
): MidiPickupState {
  // Forget past movement if another control moved the mixer.
  const last = previous?.observed === current ? previous : undefined;
  const crossed =
    last &&
    Math.min(last.position, position) <= current &&
    Math.max(last.position, position) >= current;
  const captured = Boolean(
    last?.captured || crossed || Math.abs(position - current) <= tolerance,
  );
  return { observed: captured ? position : current, position, captured };
}
