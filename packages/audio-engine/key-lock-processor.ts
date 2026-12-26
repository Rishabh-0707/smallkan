import {
  SoundTouchProcessorBase,
  STANDARD_PARAMETER_DESCRIPTORS,
  type ProcessCoreResult,
} from "@soundtouchjs/worklet-base";
import { keyLockDelayFrames } from "./key-lock-timing";
declare global {
  abstract class AudioWorkletProcessor {
    readonly port: MessagePort;
    constructor(options?: unknown);
  }
}
declare const sampleRate: number;
declare const currentFrame: number;
declare function registerProcessor(
  name: string,
  processor: typeof KeyLockProcessor,
): void;
class KeyLockProcessor extends SoundTouchProcessorBase {
  static get parameterDescriptors() {
    return STANDARD_PARAMETER_DESCRIPTORS;
  }
  private stopped = false;
  private readonly sourceFrame: number;
  private outputFrame: number | undefined;
  private outputBlocks = 0;
  private shortBlocks = 0;
  constructor(options?: { processorOptions?: { sourceStart?: number } }) {
    super("[smallkan Key Lock]", { sampleRate, sampleBufferType: "circular" });
    this.sourceFrame = Math.round(
      (options?.processorOptions?.sourceStart ?? 0) * sampleRate,
    );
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
    if (this.outputFrame === undefined) {
      if (currentFrame + outputs[0][0].length <= this.sourceFrame) return true;
      this.outputFrame = currentFrame + keyLockDelayFrames(sampleRate);
    }
    return super.process(inputs, outputs, parameters);
  }
  protected extractSamples(
    left: Float32Array,
    right: Float32Array,
    frames: number,
    available: number,
    parameters: Record<string, Float32Array>,
  ) {
    // Keep the processed frames in SoundTouch's FIFO until the fixed delay
    // has elapsed. Feed normally so downstream playback starts with a reserve.
    if (this.outputFrame !== undefined && currentFrame < this.outputFrame)
      return { outputRms: 0, outputPeak: 0 };
    return super.extractSamples(left, right, frames, available, parameters);
  }
  protected onProcessComplete(result: ProcessCoreResult) {
    if (this.outputFrame !== undefined && currentFrame < this.outputFrame)
      return;
    this.outputBlocks++;
    if (result.toExtract < result.frameCount) this.shortBlocks++;
    if (this.outputBlocks % 100 === 0)
      this.port.postMessage({
        type: "metrics",
        blocks: this.outputBlocks,
        shortBlocks: this.shortBlocks,
        buffered: result.available,
      });
  }
}
registerProcessor("smallkan-key-lock", KeyLockProcessor);
