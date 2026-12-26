// Leave room for SoundTouch's analysis and buffering across supported rates.
// Round to Web Audio render quanta so the source and output blocks align.
export function keyLockDelayFrames(sampleRate: number) {
  return Math.ceil((sampleRate * 0.2) / 128) * 128;
}
