declare const AudioWorkletProcessor: new () => { port: MessagePort };
declare const currentFrame: number;
declare const sampleRate: number;
declare function registerProcessor(
  name: string,
  processor: typeof LiveSetProbe,
): void;

class LiveSetProbe extends AudioWorkletProcessor {
  private blocks = 0;
  private silentBlocks = 0;
  private lastBeat = [-Infinity, -Infinity];
  private lastPhrase = [-Infinity, -Infinity];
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
    for (let deck = 0; deck < 2; deck++) {
      const time = currentFrame / sampleRate;
      if (
        time - this.lastBeat[deck] > 0.25 &&
        inputs[deck + 1][0]?.some((value) => Math.abs(value) > 0.15)
      ) {
        this.lastBeat[deck] = time;
        this.port.postMessage({ beat: { deck, time } });
      }
      if (
        time - this.lastPhrase[deck] > 0.25 &&
        inputs[deck + 1][0]?.some((value) => Math.abs(value) > 0.32)
      ) {
        this.lastPhrase[deck] = time;
        this.port.postMessage({ phrase: { deck, time } });
      }
    }
    if (this.blocks % 100 === 0) this.report(false);
    return true;
  }
}
registerProcessor("smallkan-live-set-probe", LiveSetProbe);
export {};
