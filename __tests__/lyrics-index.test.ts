import { describe, expect, it } from "vitest";

import { getLyrics } from "../lib/site/lyrics";
import { lyricsGroups, type LyricSummary } from "../lib/site/lyrics-index";
import { toLyricSummary } from "../lib/site/site-data";
import { trackVoice } from "../lib/site/catalog";

const albums = [
  { slug: "one", title: "One" },
  { slug: "two", title: "Two" },
];

describe("lyricsGroups", () => {
  const lyrics: LyricSummary[] = [
    { slug: "b", title: "Beta", album: "one", track: 2, voice: "Axiom" },
    { slug: "a", title: "Alpha", album: "one", track: 1 },
    { slug: "loose", title: "Loose", voice: "Narrator" },
    { slug: "stray", title: "Stray", album: "gone", track: 4 },
  ];

  it("groups songs by release in track order, links each to its lyrics and carries the voice", () => {
    const [one] = lyricsGroups(lyrics, albums);
    expect(one).toMatchObject({ key: "one", title: "One" });
    expect(one.items).toEqual([
      { href: "/lyrics/a", title: "Alpha", number: 1, voice: undefined },
      { href: "/lyrics/b", title: "Beta", number: 2, voice: "Axiom" },
    ]);
  });

  it("leaves out a release with no lyrics, and puts songs with no known release under More songs, by title", () => {
    const groups = lyricsGroups(lyrics, albums);
    expect(groups.map((g) => g.key)).toEqual(["one", "other"]);
    expect(groups[1]).toMatchObject({ title: "More songs" });
    expect(groups[1].items.map((i) => i.title)).toEqual(["Loose", "Stray"]);
  });

  it("is empty when there are no songs", () => {
    expect(lyricsGroups([], albums)).toEqual([]);
  });
});

describe("toLyricSummary", () => {
  it("gives a song the voice of the track with its slug", async () => {
    const lyrics = await getLyrics();
    expect(lyrics.length).toBeGreaterThan(0);
    for (const l of lyrics) expect(toLyricSummary(l), l.slug).toEqual({ slug: l.slug, title: l.title, album: l.album, track: l.track, voice: trackVoice(l.slug) });
    expect(toLyricSummary(lyrics.find((l) => l.slug === "cold-boot")!).voice).toBeTruthy();
  });
});
