/** A resolved resume() alone does not establish that the backend clock is ticking. */
export async function awaitAudioReady(
  context: Pick<AudioContext, "state" | "currentTime" | "resume">,
  timeoutMs = 1500,
): Promise<void> {
  if (context.state === "closed")
    throw Error("Audio engine is closed. Reopen the application.");
  let timer: ReturnType<typeof setTimeout> | undefined;
  // The polling task must also end when the timeout wins.
  let expired = false;
  const bounded = (async () => {
    await context.resume();
    const start = context.currentTime;
    while (!expired && context.state !== "closed") {
      await new Promise((resolve) => setTimeout(resolve, 20));
      if (context.state === "running" && context.currentTime > start) return;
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
