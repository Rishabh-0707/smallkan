import type { DeckID } from "./types";
import type { QueueItem } from "./preparation-types";
export interface QueuePorts {
  next(): Promise<QueueItem | undefined>;
  load(deck: DeckID, item: QueueItem, current: () => boolean): Promise<boolean>;
  consume(id: string): Promise<boolean>;
  play(deck: DeckID, current: () => boolean): Promise<void>;
  changed(deck: DeckID | null, busy: boolean): void;
  notice(text: string): void;
}
/** One transient owner of automatic progression; persistence and decoding stay in ports. */
export class QueueProgression {
  deck: DeckID | null = null;
  busy = false;
  private generation = 0;
  constructor(private ports: QueuePorts) {}
  arm(deck: DeckID | null) {
    this.generation++;
    this.deck = deck;
    this.ports.changed(this.deck, this.busy);
  }
  manual(deck: DeckID) {
    if (this.deck === deck && this.busy) this.arm(null);
  }
  async ended(deck: DeckID) {
    if (this.deck !== deck || this.busy) return;
    const generation = this.generation;
    const current = () => this.generation === generation && this.deck === deck;
    this.busy = true;
    this.ports.changed(this.deck, true);
    try {
      const item = await this.ports.next();
      if (!current()) return;
      if (!item) {
        this.arm(null);
        this.ports.notice("Queue finished");
        return;
      }
      if (!(await this.ports.load(deck, item, current))) {
        if (current()) {
          this.arm(null);
          this.ports.notice(
            "Queue progression stopped. The next entry was retained.",
          );
        }
        return;
      }
      if (!current()) return;
      if (!(await this.ports.consume(item.id))) {
        if (current()) this.arm(null);
        return;
      }
      if (current()) await this.ports.play(deck, current);
    } catch (error) {
      if (current()) {
        this.arm(null);
        this.ports.notice(
          "Queue progression stopped · " +
            (error instanceof Error ? error.message : String(error)),
        );
      }
    } finally {
      this.busy = false;
      this.ports.changed(this.deck, false);
    }
  }
}
