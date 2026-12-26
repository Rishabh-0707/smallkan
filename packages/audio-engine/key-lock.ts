import processorUrl from "./key-lock-processor.ts?worker&url";
const registrations = new WeakMap<BaseAudioContext, Promise<void>>();
export function registerKeyLock(context: BaseAudioContext) {
  let promise = registrations.get(context);
  if (!promise) {
    promise = context.audioWorklet.addModule(processorUrl);
    registrations.set(context, promise);
    void promise.catch(() => registrations.delete(context));
  }
  return promise;
}
export class KeyLockNode extends AudioWorkletNode {
  readonly rate: AudioParam;
  metrics: { blocks: number; shortBlocks: number; buffered: number } | null =
    null;
  private disposing: Promise<void> | undefined;
  private finishDispose: (() => void) | undefined;
  constructor(context: BaseAudioContext, sourceStart = context.currentTime) {
    super(context, "smallkan-key-lock", {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: { sourceStart },
    });
    this.rate = this.parameters.get("playbackRate")!;
    this.port.onmessage = (event) => {
      if (event.data?.type === "metrics") this.metrics = event.data;
      if (event.data?.type === "disposed") this.finishDispose?.();
    };
  }
  dispose(): Promise<void> {
    this.disconnect();
    return (this.disposing ??= new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timer);
        this.disconnect();
        this.port.close();
        resolve();
      };
      const timer = setTimeout(finish, 2000);
      this.finishDispose = finish;
      this.port.postMessage({ type: "dispose" });
    }));
  }
}
