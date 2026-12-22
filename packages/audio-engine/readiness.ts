/** A resolved resume() alone does not establish that the backend clock is ticking. */
export async function awaitAudioReady(
  context: Pick<AudioContext, "state" | "currentTime" | "resume">,
  timeoutMs = 1500,
  restart?: () => Promise<void>,
): Promise<void> {
  if (context.state === "closed")
    throw Error("Audio engine is closed. Reopen the application.");
  let timer: ReturnType<typeof setTimeout> | undefined;
  // The polling task must also end when the timeout wins.
  let expired = false;
  const bounded = (async () => {
    await context.resume();
    let start = context.currentTime;
    const restartAt = performance.now() + 400;
    let restarted = false;
    while (!expired) {
      await new Promise((resolve) => setTimeout(resolve, 20));
      if (expired || context.state === "closed") break;
      if (context.state === "running" && context.currentTime > start) return;
      if (
        restart &&
        !restarted &&
        context.state === "running" &&
        performance.now() >= restartAt
      ) {
        restarted = true;
        await restart();
        start = context.currentTime;
      }
    }
    if (!expired) throw Error("Audio engine closed during startup");
  })();
  try {
    await Promise.race([
      bounded,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          expired = true;
          reject(
            Error(
              "Audio clock did not advance after resume. Check the output device and retry.",
            ),
          );
        }, timeoutMs);
      }),
    ]);
  } finally {
    expired = true;
    clearTimeout(timer);
  }
}
