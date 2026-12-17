import type { DeckID } from "./types";
export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
}
export interface QueueItem {
  id: string;
  trackId: string;
}
export interface PlayEvent {
  trackId: string;
  deckId: DeckID;
  at: number;
}
export interface Preparation {
  playlists: Playlist[];
  queue: QueueItem[];
  recent: PlayEvent[];
}
export interface PreparationSnapshot {
  revision: number;
  data: Preparation;
}
export type PreparationAction =
  | { type: "create"; playlist: Playlist }
  | { type: "rename"; id: string; name: string }
  | { type: "delete"; id: string }
  | { type: "add" | "remove"; id: string; trackId: string }
  | { type: "move"; id: string; trackId: string; direction: -1 | 1 }
  | { type: "enqueue"; item: QueueItem }
  | { type: "dequeue"; id: string }
  | { type: "moveQueue"; id: string; direction: -1 | 1 }
  | { type: "played"; event: PlayEvent };
