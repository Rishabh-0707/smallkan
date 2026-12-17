import { describe, it, expect } from "vitest";
import {
  encodePlaylistText,
  parsePlaylistText,
  referenceName,
} from "../packages/music-library/playlist-text.mjs";
describe("M3U and PLS exchange", () => {
  it("round-trips ordered local URLs, identities and UTF-8 playlist names", () => {
    const entries = [
      { reference: "file:///Users/DJ/Music/A%20B.wav", id: "practice-0" },
      { reference: "smallkan:track:practice-999", id: "practice-999" },
    ];
    for (const format of ["m3u", "pls"] as const) {
      const decoded = parsePlaylistText(
        encodePlaylistText("Café set", entries, format),
        format,
      );
      expect(decoded.name).toBe("Café set");
      expect(decoded.entries).toEqual(entries);
    }
  });
  it("reads plain and extended M3U, BOM, CRLF, Windows and relative paths without opening them", () => {
    const p = parsePlaylistText(
      "\uFEFF#EXTM3U\r\n#EXTINF:15,A title\r\nC:\\Music\\song.wav\r\n../Other/file.mp3\r\n",
      "m3u",
    );
    expect(p.entries.map((e) => referenceName(e.reference))).toEqual([
      "song.wav",
      "file.mp3",
    ]);
    expect(referenceName("file:///Music/A%20B.wav")).toBe("A B.wav");
  });
  it("orders numbered PLS fields and validates version, counts and duplicates", () => {
    const p = parsePlaylistText(
      "[Playlist]\nFile2=two.wav\nFile1=one.wav\nTitle1=One\nLength1=-1\nNumberOfEntries=2\nVersion=2",
      "pls",
    );
    expect(p.entries.map((e) => e.reference)).toEqual(["one.wav", "two.wav"]);
    for (const text of [
      "[playlist]\nFile1=a\nFile1=b",
      "[playlist]\nFile2=a\nNumberOfEntries=1",
      "[playlist]\nVersion=3",
      "[playlist]\nFile1=a\nNumberOfEntries=2",
    ]) {
      expect(() => parsePlaylistText(text, "pls")).toThrow();
    }
  });
  it("rejects remote media, UNC URLs, HLS, invalid IDs and control characters", () => {
    for (const ref of [
      "https://example.com/live",
      "data:audio/wav;base64,AAAA",
      "file://remote/share/a.wav",
      "\\\\server\\music.wav",
      "smallkan:track:../secret",
      "a\0b.wav",
    ]) {
      expect(() => parsePlaylistText(ref, "m3u")).toThrow();
    }
    expect(() => parsePlaylistText("#EXT-X-VERSION:3\na.ts", "m3u")).toThrow(
      "HLS",
    );
    expect(() => parsePlaylistText("#SMALLKAN-ID:practice-1", "m3u")).toThrow(
      "Orphan",
    );
  });
  it("bounds entries, bytes and metadata injection", () => {
    expect(() => parsePlaylistText("a.wav\n".repeat(2001), "m3u")).toThrow(
      "2,000",
    );
    expect(() => parsePlaylistText("a".repeat(1024 * 1024 + 1), "pls")).toThrow(
      "1 MiB",
    );
    expect(() =>
      encodePlaylistText("Set", [{ reference: "one.wav\nhttps://bad" }], "m3u"),
    ).toThrow();
    expect(encodePlaylistText("Set\nInjected", [], "m3u")).toContain(
      "#PLAYLIST:Set Injected\n",
    );
  });
});
