import { describe, it, expect, vi } from "vitest";
import {
  QueueProgression,
  type QueuePorts,
} from "../packages/music-library/queue-progression";
import {
  emptyPreparation,
  reducePreparation,
} from "../packages/music-library/preparation";
function fixture() {
  const item = {
    id: "00000000-0000-4000-8000-000000000001",
    trackId: "practice-0",
  };
  const ports: QueuePorts = {
    next: vi.fn(async () => item),
    load: vi.fn(async () => true),
    consume: vi.fn(async () => true),
    play: vi.fn(async () => {}),
    changed: vi.fn(),
    notice: vi.fn(),
  };
  return { ports, item, queue: new QueueProgression(ports) };
}
describe("automatic queue progression", () => {
  it("is off by default, selects one deck and serializes duplicate end notifications", async () => {
    const { ports, queue } = fixture();
    await queue.ended("A");
    expect(ports.next).not.toHaveBeenCalled();
    queue.arm("A");
    await queue.ended("B");
    const a = queue.ended("A"),
      b = queue.ended("A");
    await Promise.all([a, b]);
    expect(ports.play).toHaveBeenCalledTimes(1);
    expect(ports.consume).toHaveBeenCalledTimes(1);
  });
  it("retains a failed head and disables automatic playback", async () => {
    const { ports, queue } = fixture();
    ports.load = vi.fn(async () => false);
    queue.arm("A");
    await queue.ended("A");
    expect(queue.deck).toBe(null);
    expect(ports.consume).not.toHaveBeenCalled();
    expect(ports.play).not.toHaveBeenCalled();
  });
  it("stops cleanly when the queue is empty or persistence fails", async () => {
    const { ports, queue } = fixture();
    ports.next = vi.fn(async () => undefined);
    queue.arm("A");
    await queue.ended("A");
    expect(queue.deck).toBe(null);
    expect(ports.play).not.toHaveBeenCalled();
    ports.next = vi.fn(async () => ({ id: "x", trackId: "practice-0" }));
    ports.consume = vi.fn(async () => false);
    queue.arm("B");
    await queue.ended("B");
    expect(queue.deck).toBe(null);
    expect(ports.play).not.toHaveBeenCalled();
  });
  it("manual takeover invalidates pending loads and never starts them", async () => {
    const { ports, queue } = fixture();
    let finish!: () => void;
    let accepted = true;
    ports.load = async (_id, _item, current) => {
      await new Promise<void>((r) => (finish = r));
      accepted = current();
      return accepted;
    };
    queue.arm("A");
    const task = queue.ended("A");
    await Promise.resolve();
    queue.manual("A");
    finish();
    await task;
    expect(accepted).toBe(false);
    expect(ports.consume).not.toHaveBeenCalled();
    expect(ports.play).not.toHaveBeenCalled();
    expect(queue.busy).toBe(false);
  });
  it("an off switch while saving prevents autoplay after a successful load", async () => {
    const { ports, queue } = fixture();
    ports.consume = async () => {
      queue.arm(null);
      return true;
    };
    queue.arm("A");
    await queue.ended("A");
    expect(ports.play).not.toHaveBeenCalled();
  });
  it("requires the exact persisted queue head before consuming", () => {
    const { item } = fixture();
    const initial = { ...emptyPreparation(), queue: [item] };
    expect(() =>
      reducePreparation(initial, { type: "consumeHead", id: "different" }),
    ).toThrow("Queue changed");
    expect(initial.queue).toHaveLength(1);
    expect(
      reducePreparation(initial, { type: "consumeHead", id: item.id }).queue,
    ).toEqual([]);
  });
});
