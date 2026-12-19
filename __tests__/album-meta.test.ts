import { describe, expect, it } from "vitest";

import { albumMetaLine } from "../lib/site/album-meta";

const tracks = (n: number) => Array.from({ length: n }, (_, i) => ({ number: i + 1 }));

describe("albumMetaLine", () => {
  it("is the year and the number of songs, counted from the tracks it is given", () => {
    expect(albumMetaLine({ year: 2026, tracks: tracks(5) })).toBe("2026 · 5 songs");
    expect(albumMetaLine({ year: 2026, tracks: tracks(12) })).toBe("2026 · 12 songs");
  });

  it("says song, not songs, for an album of one", () => {
    expect(albumMetaLine({ year: 2026, tracks: tracks(1) })).toBe("2026 · 1 song");
  });

  it("says there are no recordings yet when there are no tracks", () => {
    expect(albumMetaLine({ year: 2026, tracks: [] })).toBe("2026 · No recordings yet");
  });

  it("leaves the year out for unreleased material", () => {
    expect(albumMetaLine({ tracks: tracks(2) })).toBe("2 songs");
    expect(albumMetaLine({ tracks: [] })).toBe("No recordings yet");
  });
});
