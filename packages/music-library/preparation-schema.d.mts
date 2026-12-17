import type {
  Preparation,
  Playlist,
  SmartRules,
  PlaylistExchange,
} from "./preparation-types";
export function emptyPreparation(): Preparation;
export function validPreparation(value: unknown): value is Preparation;

export function validRules(value: unknown): value is SmartRules;
export function validPlaylist(value: unknown): value is Playlist;
export function validPlaylistExchange(
  value: unknown,
): value is PlaylistExchange;
