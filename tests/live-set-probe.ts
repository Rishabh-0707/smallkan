declare const AudioWorkletProcessor: new () => { port: MessagePort };
declare function registerProcessor(
  name: string,
  processor: typeof LiveSetProbe,
): void;

class LiveSetProbe extends AudioWorkletProcessor {
  private blocks = 0;
  private silentBlocks = 0;
  constructor() {
    super();
    this.port.onmessage = () => this.report(true);
  }
  private report(final: boolean) {
    this.port.postMessage({
      blocks: this.blocks,
      silentBlocks: this.silentBlocks,
      final,
    });
  }
  process(inputs: Float32Array[][]) {
    if (
      !inputs[0].some((channel) =>
        channel.some((value) => Math.abs(value) > 0.0001),
      )
    )
      this.silentBlocks++;
    this.blocks++;
    if (this.blocks % 100 === 0) this.report(false);
    return true;
  }
}
registerProcessor("smallkan-live-set-probe", LiveSetProbe);
export {};
