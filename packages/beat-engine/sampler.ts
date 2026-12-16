// Small original voices, rendered once at the output device sample rate.
export function synthesize(ctx: BaseAudioContext, voice: number) {
  const duration = [
    0.45, 0.2, 0.09, 0.21, 0.4, 0.17, 0.42, 0.32, 0.1, 0.12, 0.25, 0.48, 0.6,
    0.4, 0.75, 0.85,
  ][voice];
  const buffer = ctx.createBuffer(
    1,
    Math.ceil(ctx.sampleRate * duration),
    ctx.sampleRate,
  );
  const data = buffer.getChannelData(0);
  let seed = voice + 1,
    previous = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / ctx.sampleRate;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1,
      high = (noise - previous) * 0.5;
    previous = noise;
    const wave = (f: number) => Math.sin(2 * Math.PI * f * t);
    let v = 0;
    switch (voice) {
      case 0:
        v =
          Math.sin(2 * Math.PI * (46 * t + 2.2 * (1 - Math.exp(-45 * t)))) *
          Math.exp(-10 * t);
        break;
      case 1:
        v = (0.8 * noise + 0.3 * wave(178)) * Math.exp(-23 * t);
        break;
      case 2:
      case 4:
      case 5:
        v = high * Math.exp(-t * (voice === 2 ? 64 : voice === 4 ? 12 : 28));
        break;
      case 3:
        v = noise * (0.4 + 0.6 * Math.abs(wave(45))) * Math.exp(-18 * t);
        break;
      case 6:
      case 7:
      case 11:
        v =
          Math.sin(
            2 *
              Math.PI *
              ((voice === 6 ? 86 : voice === 7 ? 144 : 68) * t +
                1.2 * (1 - Math.exp(-20 * t))),
          ) * Math.exp(-12 * t);
        break;
      case 15:
        v = (noise + wave(60)) * 0.55 * Math.exp(-6 * t);
        break;
      default: {
        const f = [960, 710, 520, 0, 55, 330, 880][voice - 8];
        v =
          (wave(f) + 0.3 * wave(f * 1.51)) *
          0.7 *
          Math.exp((-4 * t) / duration);
      }
    }
    data[i] = v * 0.62 * Math.min(1, i / 32, (data.length - i) / 64);
  }
  return buffer;
}
