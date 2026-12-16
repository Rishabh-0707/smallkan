import {
  SoundTouchProcessorBase,
  STANDARD_PARAMETER_DESCRIPTORS,
  type ProcessCoreResult,
} from "@soundtouchjs/worklet-base";
declare global {
  abstract class AudioWorkletProcessor {
    readonly port: MessagePort;
    constructor(options?: unknown);
  }
}
declare const sampleRate: number;
declare function registerProcessor(
  name: string,
  processor: typeof KeyLockProcessor,
): void;
class KeyLockProcessor extends SoundTouchProcessorBase {
  static get parameterDescriptors() {
    return STANDARD_PARAMETER_DESCRIPTORS;
  }
  private stopped = false;
  constructor() {
    super("[smallkan Key Lock]", { sampleRate, sampleBufferType: "circular" });
    this._pipe.setStretchParameters({
      sequenceMs: 80,
      seekWindowMs: 20,
      overlapMs: 8,
      quickSeek: true,
    });
    this.port.addEventListener("message", (event) => {
      if (event.data?.type === "dispose") {
        this.stopped = true;
        this.port.postMessage({ type: "disposed" });
      }
    });
    this.port.start();
  }
  process(
    inputs: Float32Array[][],
    outputs: Float32Array[][],
    parameters: Record<string, Float32Array>,
  ) {
    if (this.stopped) return false;
    return super.process(inputs, outputs, parameters);
  }
  protected onProcessComplete(result: ProcessCoreResult) {
    if (this._blockCount % 100 === 0)
      this.port.postMessage({
        type: "metrics",
        blocks: this._blockCount,
        shortBlocks: this._underrunCount,
        buffered: result.available,
      });
  }
}
registerProcessor("smallkan-key-lock", KeyLockProcessor);
