import type { DeckID } from "./types";
export interface SmartRules {
  text: string;
  genre: string;
  minBpm: number | null;
  maxBpm: number | null;
  source: "all" | "local" | "practice";
  favoritesOnly: boolean;
  sort: "library" | "title" | "bpm";
  limit: number;
}
export interface PlaylistExchange {
  format: "smallkan-playlist";
  version: 1;
  playlist: Omit<Playlist, "id">;
}
export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  rules?: SmartRules;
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
  | { type: "rules"; id: string; rules: SmartRules }
  | { type: "rename"; id: string; name: string }
  | { type: "delete"; id: string }
  | { type: "add" | "remove"; id: string; trackId: string }
  | { type: "move"; id: string; trackId: string; direction: -1 | 1 }
  | { type: "enqueue"; item: QueueItem }
  | { type: "dequeue"; id: string }
  | { type: "consumeHead"; id: string }
  | { type: "restoreHead"; item: QueueItem }
  | { type: "moveQueue"; id: string; direction: -1 | 1 }
  | { type: "played"; event: PlayEvent };
