export interface TextEntry {
  reference: string;
  id?: string;
}
export interface TextPlaylist {
  name: string;
  entries: TextEntry[];
}
export function parsePlaylistText(
  text: string,
  format: "m3u" | "pls",
  fallback?: string,
): TextPlaylist;
export function encodePlaylistText(
  name: string,
  entries: TextEntry[],
  format: "m3u" | "pls",
): string;
export function referenceName(ref: string): string;
