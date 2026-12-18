import { afterEach, describe, expect, it, vi } from "vitest";

import { listAudioKeys } from "../lib/site/audio";
import { albums, audioFile, audioKey, getCatalog } from "../lib/site/catalog";
import { getLyric, getLyrics, parseLyric } from "../lib/site/lyrics";
import { dateParts, getShow, longDate, shows } from "../lib/site/tour";

describe("lyrics", () => {
  it("parses frontmatter and labelled sections", () => {
    const l = parseLyric("x", '---\ntitle: "X"\nalbum: a\ntrack: 3\n---\n\n### Verse 1\nline one\nline two\n\n### Chorus\nhey\n');
    expect(l).toMatchObject({ title: "X", album: "a", track: 3 });
    expect(l.sections.map((s) => s.label)).toEqual(["Verse 1", "Chorus"]);
    expect(l.sections[0].lines).toEqual(["line one", "line two"]);
  });

  it("keeps repeated labels as separate sections", () => {
    const l = parseLyric("x", "### Chorus\na\n\n### Chorus\nb\n");
    expect(l.sections).toHaveLength(2);
  });

  it("takes a {romaji | English} gloss off the line and keeps it beside it", () => {
    const l = parseLyric("x", "### Chorus\nTake the number\n(いたい) {itai | it hurts}\nStay up\n");
    expect(l.sections[0].lines).toEqual(["Take the number", "(いたい)", "Stay up"]);
    expect(l.sections[0].notes).toEqual([undefined, { romaji: "itai", english: "it hurts" }, undefined]);
  });

  it("has no notes at all on a section with no gloss", () => {
    const l = parseLyric("x", "### Verse 1\nplain\nlines {not a gloss}\n");
    expect(l.sections[0]).toEqual({ label: "Verse 1", lines: ["plain", "lines {not a gloss}"] });
  });

  it("keeps the notes in step with the lines when blank lines are trimmed", () => {
    const l = parseLyric("x", "### A\n(まあだだよ) {maa da da yo | not yet!}\n\n\n");
    expect(l.sections[0].lines).toEqual(["(まあだだよ)"]);
    expect(l.sections[0].notes).toEqual([{ romaji: "maa da da yo", english: "not yet!" }]);
  });

  it("keeps notes the same length as lines wherever the glosses fall", () => {
    // A gloss on the first, a middle and the last line, a blank line between lines, and sections with one gloss at each
    // end or none: whenever `notes` is present it lines up with `lines` one for one.
    const l = parseLyric(
      "x",
      [
        "### Glossed",
        "first {a | one}",
        "plain",
        "middle {b | two}",
        "",
        "last {c | three}",
        "",
        "### First only",
        "first {a | one}",
        "plain",
        "plain",
        "",
        "### Last only",
        "plain",
        "plain",
        "last {c | three}",
        "",
        "### None",
        "plain",
        "",
        "plain",
        "",
      ].join("\n"),
    );
    const [glossed, firstOnly, lastOnly, none] = l.sections;
    expect(glossed.lines).toEqual(["first", "plain", "middle", "", "last"]);
    expect(glossed.notes).toEqual([
      { romaji: "a", english: "one" },
      undefined,
      { romaji: "b", english: "two" },
      undefined,
      { romaji: "c", english: "three" },
    ]);
    expect(firstOnly.lines).toEqual(["first", "plain", "plain"]);
    expect(firstOnly.notes).toEqual([{ romaji: "a", english: "one" }, undefined, undefined]);
    expect(lastOnly.lines).toEqual(["plain", "plain", "last"]);
    expect(lastOnly.notes).toEqual([undefined, undefined, { romaji: "c", english: "three" }]);
    expect(none.lines).toEqual(["plain", "", "plain"]);
    expect(none).not.toHaveProperty("notes");
    for (const s of l.sections) if (s.notes) expect(s.notes).toHaveLength(s.lines.length);
  });

  it("rejects unsafe slugs", async () => {
    expect(await getLyric("../package")).toBeUndefined();
    expect(await getLyric("does-not-exist")).toBeUndefined();
  });

  it("parses a seeded lyric with its labelled sections", async () => {
    const l = await getLyric("orientation");
    expect(l).toMatchObject({ title: "Orientation", album: "severed", track: 1 });
    expect(l?.sections.map((x) => x.label)).toEqual(["Verse 1", "Pre-Chorus", "Chorus", "Verse 2", "Pre-Chorus", "Chorus", "Bridge", "Final Chorus", "Outro"]);
  });

  it("loads every seeded lyric", async () => {
    const all = await getLyrics();
    expect(all.length).toBeGreaterThanOrEqual(3);
    expect(all.every((l) => l.sections.length > 0)).toBe(true);
  });
});

describe("catalog", () => {
  it("names audio files <NN>-<slug>.m4a", () => {
    const t = { number: 3, slug: "back-of-the-toilet", title: "x" };
    expect(audioFile(t)).toBe("03-back-of-the-toilet.m4a");
    expect(audioKey("severed", t)).toBe("severed/03-back-of-the-toilet.m4a");
  });

  it("has a lyric for every track that claims one", async () => {
    const catalog = await getCatalog();
    const lyrics = new Set((await getLyrics()).map((l) => l.slug));
    for (const a of catalog) for (const t of a.tracks) expect(t.hasLyrics).toBe(lyrics.has(t.slug));
  });

  it("has exactly one featured album", () => {
    expect(albums.filter((a) => a.featured)).toHaveLength(1);
  });

  it("numbers each album's tracks without gaps or repeats, with a unique slug each", () => {
    for (const a of albums) {
      expect(a.tracks.map((t) => t.number), a.slug).toEqual(a.tracks.map((_, i) => i + 1));
      expect(new Set(a.tracks.map((t) => t.slug)).size, a.slug).toBe(a.tracks.length);
    }
  });

  it("gives a voice, when a track has one, as a non-blank string", () => {
    for (const t of albums.flatMap((a) => a.tracks)) {
      if (t.voice !== undefined) expect(t.voice.trim()).not.toBe("");
    }
  });
});

describe("audio bucket listing", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("treats every track as unavailable when credentials are missing", async () => {
    vi.stubEnv("R2_ACCOUNT_ID", "");
    expect((await listAudioKeys()).size).toBe(0);
  });
});

describe("tour", () => {
  it("is sorted by date and has unique ids", () => {
    expect(shows.map((s) => s.date)).toEqual([...shows.map((s) => s.date)].sort());
    expect(new Set(shows.map((s) => s.id)).size).toBe(shows.length);
  });

  it("formats dates without timezone drift", () => {
    expect(dateParts("2027-03-12")).toEqual({ month: "MAR", day: "12", year: 2027 });
    expect(longDate("2027-03-12")).toBe("Friday, March 12, 2027");
  });

  it("seeds one on-sale and one sold-out placeholder date, so both ticket pages can be exercised", () => {
    expect(shows.map((s) => s.status)).toEqual(["on-sale", "sold-out"]);
    expect(getShow(shows[1].id)?.venue).toBe("Placeholder Theatre");
  });
});
