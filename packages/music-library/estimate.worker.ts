// Browser preview estimates tempo from periodic changes in short-time energy.
self.onmessage = ({ data }: { data: Float32Array }) => {
  const hop = 110,
    sr = 11025,
    env: number[] = [];
  let prev = 0;
  for (let i = 0; i + hop < data.length; i += hop) {
    let sum = 0;
    for (let j = i; j < i + hop; j++) sum += data[j] * data[j];
    const e = Math.sqrt(sum / hop);
    env.push(Math.max(0, e - prev));
    prev = e;
  }
  const power = env.reduce((s, v) => s + v * v, 0);
  let best = 0,
    lag = 0;
  for (let k = 34; k <= 92; k++) {
    let corr = 0;
    for (let i = k; i < env.length; i++) corr += env[i] * env[i - k];
    if (corr > best) {
      best = corr;
      lag = k;
    }
  }
  const confidence = best / (power + 1e-9);
  const bpm =
    env.length > 400 && confidence > 0.18
      ? Math.round((600 * sr) / (hop * lag)) / 10
      : null;
  self.postMessage({
    bpm,
    confidence,
    key: null,
    firstBeat: null,
    analysisVersion: "energy-period-browser/1",
  });
};
