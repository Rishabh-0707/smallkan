export const coachRecordingSeconds = 60;

// Capture the existing post-master feed without changing the live mix.
export function captureCoachAudio(context: AudioContext, stream: MediaStream) {
  if (typeof MediaRecorder === "undefined") return null;
  const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 128_000 });
  const chunks: Blob[] = [];
  let size = 0;
  let discarded = false;
  const stopped = new Promise<Blob | null>((resolve) => {
    recorder.ondataavailable = ({ data }) => {
      if (discarded || !data.size) return;
      size += data.size;
      if (size > 2 * 1024 * 1024) discard();
      else chunks.push(data);
    };
    recorder.onstop = () => {
      clearTimeout(limit);
      resolve(
        discarded || !chunks.length
          ? null
          : new Blob(chunks, { type: recorder.mimeType }),
      );
      chunks.length = 0;
    };
    recorder.onerror = () => {
      discard();
      resolve(null);
    };
  });
  const start = context.currentTime;
  recorder.start(500);
  const limit = setTimeout(stop, coachRecordingSeconds * 1000);

  function stop() {
    clearTimeout(limit);
    if (recorder.state !== "inactive") recorder.stop();
  }
  function discard() {
    discarded = true;
    chunks.length = 0;
    stop();
  }
  return {
    start,
    discard,
    async finish() {
      stop();
      const blob = await stopped;
      return blob && !discarded
        ? context.decodeAudioData(await blob.arrayBuffer())
        : null;
    },
  };
}
