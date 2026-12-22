import type { DeckID, Track } from "./types";
import type { QueueItem } from "./preparation-types";
interface Ports {
  head(): Promise<QueueItem | undefined>;
  track(id: string): Track | undefined;
  decode(track: Track): Promise<AudioBuffer>;
  consume(id: string): Promise<boolean>;
  restore(item: QueueItem): Promise<boolean>;
  remaining(deck: DeckID): number | null;
  schedule(
    deck: DeckID,
    track: Track,
    buffer: AudioBuffer,
    seconds: number,
    done: () => void,
  ): DeckID;
  cancel(): void;
  changed(deck: DeckID | null): void;
  notice(message: string): void;
}
/** One decoded head cached off the audio thread; no persistence in engine callbacks. */
export class PreloadedQueue {
  deck: DeckID | null = null;
  private generation = 0;
  private busy = false;
  private scheduled = false;
  private cached: {
    item: QueueItem;
    track: Track;
    buffer: AudioBuffer;
  } | null = null;
  seconds = 0;
  constructor(private ports: Ports) {}
  arm(deck: DeckID | null, seconds = 0) {
    this.generation++;
    this.ports.cancel();
    this.cached = null;
    this.scheduled = false;
    this.deck = deck;
    this.seconds = seconds;
    this.ports.changed(deck);
  }
  async tick() {
    if (!this.deck || this.busy || this.scheduled) return;
    const deck = this.deck,
      generation = this.generation,
      current = () => this.generation === generation;
    let consumed: QueueItem | undefined;
    this.busy = true;
    try {
      const item = await this.ports.head();
      if (!current()) return;
      if (!item) {
        this.arm(null);
        return;
      }
      if (this.cached?.item.id !== item.id) {
        const track = this.ports.track(item.trackId);
        if (!track) throw Error("Queued media is unavailable");
        const buffer = await this.ports.decode(track);
        if (!current()) return;
        this.cached = { item, track, buffer };
      }
      const remaining = this.ports.remaining(deck);
      if (remaining === null) return;
      if (remaining > this.seconds + 1) return;
      if (remaining < 0.15)
        throw Error("Preload missed handoff deadline; queue retained");
      if (!(await this.ports.consume(item.id))) {
        if (current()) this.arm(null);
        return;
      }
      consumed = item;
      if (!current()) {
        await this.ports.restore(item);
        return;
      }
      const cached = this.cached!;
      const to = this.ports.schedule(
        deck,
        cached.track,
        cached.buffer,
        this.seconds,
        () => {
          if (current()) {
            this.scheduled = false;
            this.cached = null;
            this.deck = to;
            this.ports.changed(to);
          }
        },
      );
      consumed = undefined;
      this.scheduled = true;
    } catch (error) {
      if (consumed) await this.ports.restore(consumed);
      if (current()) {
        this.arm(null);
        this.ports.notice(
          "Preloaded progression stopped · " +
            (error instanceof Error ? error.message : String(error)),
        );
      }
    } finally {
      this.busy = false;
    }
  }
}
