export const MIDI_CALIBRATION_TAPS = 8;
const MAX_OFFSET_MS = 150;

export interface MidiCalibrationTap {
  beat: number;
  offsetMs: number;
}

export function normalizeMidiOffset(value: unknown) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.round(Math.max(-MAX_OFFSET_MS, Math.min(MAX_OFFSET_MS, value)))
    : 0;
}

export function midiRecordingTime(time: number, offsetMs: number) {
  return time - normalizeMidiOffset(offsetMs) / 1000;
}

export function midiCalibrationTap(
  time: number,
  tempo: number,
  epoch: number,
  afterBeat: number,
): MidiCalibrationTap | null {
  const secondsPerBeat = 60 / tempo;
  const beat = Math.round((time - epoch) / secondsPerBeat);
  const offsetMs = (time - (epoch + beat * secondsPerBeat)) * 1000;
  return beat > afterBeat && Math.abs(offsetMs) <= MAX_OFFSET_MS
    ? { beat, offsetMs }
    : null;
}

export function estimateMidiOffset(taps: readonly MidiCalibrationTap[]) {
  const offsets = taps.map(({ offsetMs }) => offsetMs).sort((a, b) => a - b);
  const middle = (offsets.length - 1) / 2;
  return normalizeMidiOffset(
    (offsets[Math.floor(middle)] + offsets[Math.ceil(middle)]) / 2,
  );
}
