import { database } from "./library";
import { emptyPreparation, validPreparation } from "./preparation-schema.mjs";
import type {
  Preparation,
  PreparationSnapshot,
  PreparationAction,
} from "./preparation-types";
export { emptyPreparation };
function move<T>(items: T[], index: number, direction: number) {
  const target = index + direction;
  if (index < 0 || target < 0 || target >= items.length) return items;
  const result = [...items];
  [result[index], result[target]] = [result[target], result[index]];
  return result;
}
export function reducePreparation(
  data: Preparation,
  action: PreparationAction,
): Preparation {
  let result = data;
  switch (action.type) {
    case "create":
      result = {
        ...data,
        playlists: [
          ...data.playlists,
          { ...action.playlist, name: action.playlist.name.trim() },
        ],
      };
      break;
    case "rules":
    case "rename":
    case "delete":
    case "add":
    case "remove":
    case "move": {
      const playlist = data.playlists.find((p) => p.id === action.id);
      if (!playlist) throw Error("Playlist no longer exists");
      let next = playlist;
      if (["add", "remove", "move"].includes(action.type) && playlist.rules)
        throw Error(
          "Smart playlists update from rules. Edit the rules instead.",
        );
      if (action.type === "rules")
        next = { ...playlist, trackIds: [], rules: action.rules };
      if (action.type === "rename")
        next = { ...playlist, name: action.name.trim() };
      if (action.type === "add")
        next = {
          ...playlist,
          trackIds: playlist.trackIds.includes(action.trackId)
            ? playlist.trackIds
            : [...playlist.trackIds, action.trackId],
        };
      if (action.type === "remove")
        next = {
          ...playlist,
          trackIds: playlist.trackIds.filter((id) => id !== action.trackId),
        };
      if (action.type === "move")
        next = {
          ...playlist,
          trackIds: move(
            playlist.trackIds,
            playlist.trackIds.indexOf(action.trackId),
            action.direction,
          ),
        };
      result = {
        ...data,
        playlists:
          action.type === "delete"
            ? data.playlists.filter((p) => p.id !== action.id)
            : data.playlists.map((p) => (p.id === action.id ? next : p)),
      };
      break;
    }
    case "enqueue":
      result = {
        ...data,
        queue: data.queue.some((q) => q.trackId === action.item.trackId)
          ? data.queue
          : [...data.queue, action.item],
      };
      break;
    case "restoreHead":
      result = {
        ...data,
        queue: data.queue.some(
          (q) => q.id === action.item.id || q.trackId === action.item.trackId,
        )
          ? data.queue
          : [action.item, ...data.queue],
      };
      break;
    case "consumeHead":
      if (data.queue[0]?.id !== action.id)
        throw Error("Queue changed before automatic playback. Entry retained.");
      result = { ...data, queue: data.queue.slice(1) };
      break;
    case "dequeue":
      result = { ...data, queue: data.queue.filter((q) => q.id !== action.id) };
      break;
    case "moveQueue":
      result = {
        ...data,
        queue: move(
          data.queue,
          data.queue.findIndex((q) => q.id === action.id),
          action.direction,
        ),
      };
      break;
    case "played": {
      const existing = data.recent.find(
        (e) => e.trackId === action.event.trackId,
      );
      if (existing && existing.at > action.event.at) return data;
      result = {
        ...data,
        recent: [
          action.event,
          ...data.recent.filter((e) => e.trackId !== action.event.trackId),
        ]
          .sort((a, b) => b.at - a.at)
          .slice(0, 100),
      };
      break;
    }
  }
  if (!validPreparation(result))
    throw Error("Invalid collection or collection limit reached");
  return result;
}
export async function readPreparation(): Promise<PreparationSnapshot> {
  let value: PreparationSnapshot;
  if (window.localMusic) value = await window.localMusic.loadPreparation();
  else {
    const db = await database();
    value = await new Promise((resolve, reject) => {
      const request = db
        .transaction("preparation")
        .objectStore("preparation")
        .get("current");
      request.onsuccess = () =>
        resolve(request.result ?? { revision: 0, data: emptyPreparation() });
      request.onerror = () => reject(request.error);
    });
  }
  if (
    !Number.isSafeInteger(value?.revision) ||
    value.revision < 0 ||
    !validPreparation(value.data)
  )
    throw Error("Saved set preparation is invalid");
  return value;
}
async function writePreparation(
  data: Preparation,
  revision: number,
): Promise<PreparationSnapshot | null> {
  if (!validPreparation(data)) throw Error("Invalid set preparation");
  if (window.localMusic)
    return window.localMusic.savePreparation(data, revision);
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("preparation", "readwrite"),
      store = tx.objectStore("preparation"),
      request = store.get("current");
    let result: PreparationSnapshot | null = null;
    request.onsuccess = () => {
      const previous: PreparationSnapshot = request.result ?? {
        revision: 0,
        data: emptyPreparation(),
      };
      if (previous.revision === revision) {
        result = { revision: revision + 1, data };
        store.put(result, "current");
      }
    };
    tx.oncomplete = () => resolve(result);
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}
let mutationQueue: Promise<unknown> = Promise.resolve();
export function mutatePreparation(
  action: PreparationAction,
): Promise<PreparationSnapshot> {
  const task = mutationQueue.then(async () => {
    for (let attempt = 0; attempt < 3; attempt++) {
      const current = await readPreparation();
      const next = reducePreparation(current.data, action);
      const saved = await writePreparation(next, current.revision);
      if (saved) return saved;
    }
    throw Error("Set preparation changed in another window. Retry.");
  });
  mutationQueue = task.catch(() => {});
  return task;
}
