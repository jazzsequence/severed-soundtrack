import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * A number of songs typed into written copy goes stale the moment the tracklist grows (it grows until the campaign
 * ends), so none may be hard-coded: not in band.config.json, content, data, the page and component sources, metadata
 * strings, comments or docs. A count computed from the track data at render time (`${n} songs`) is fine: it holds no
 * digit, so it never matches, and it can never disagree with data/albums.json (e2e/standards.spec.ts checks that).
 */
const NUMBER_WORDS = [
  "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "hundred", "dozen",
].join("|");
// A space or a hyphen joins the number to the noun ("31 songs", "a 31-song record"; "thirty-one songs" is caught by its "one").
// Not covered on purpose: a count written the other way round ("songs: 31"), which copy has no reason to use.
// "one song at a time" is an idiom about pace, not a count, so it is the one phrase let through.
const COUNT_PHRASE = new RegExp(`\\b(?:\\d+|${NUMBER_WORDS})[\\s-]+(?:songs?|tracks?)\\b(?!\\s+at\\s+a\\s+time)`, "i");

function hardcodedCount(text: string): string | undefined {
  return COUNT_PHRASE.exec(text)?.[0];
}

/** Every string value in a parsed JSON document (keys and numbers are not copy; `"number": 12` is data). */
function jsonStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(jsonStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(jsonStrings);
  return [];
}

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "node_modules" || name === ".next" ? [] : files(path, ext);
    return ext.test(name) ? [path] : [];
  });
}

const copyTexts = (): { file: string; text: string }[] => {
  const out: { file: string; text: string }[] = [];
  for (const path of ["band.config.json", ...files("data", /\.json$/), ...files("content", /\.json$/)]) {
    const strings = jsonStrings(JSON.parse(readFileSync(path, "utf8")));
    out.push(...strings.map((text) => ({ file: path, text })));
  }
  for (const path of [...files("content", /\.md$/), "README.md", "CONTENT.md", "SETUP.md", "CLAUDE.md"]) {
    out.push({ file: path, text: readFileSync(path, "utf8") });
  }
  for (const dir of ["app", "components", "lib"]) {
    for (const path of files(dir, /\.(tsx?|css|mdx?)$/)) out.push({ file: path, text: readFileSync(path, "utf8") });
  }
  return out;
};

describe("no hard-coded number of songs in written copy", () => {
  it("catches a digit or a number word before song(s) or track(s), in any case", () => {
    for (const bad of ["31 songs", "Eleven Songs", "a record of 12 tracks", "TWO TRACKS", "1 song", "one track", "20 songs in all", "a 31-song rock opera", "a twelve-track record", "thirty songs", "forty tracks", "thirty-one songs"]) {
      expect(hardcodedCount(bad), bad).toBeDefined();
    }
  });

  it("lets a count that is computed at render time, and ordinary wording, through", () => {
    for (const ok of [
      "`${n} songs`",
      "{album.tracks.length} songs",
      "${n} ${n === 1 ? \"song\" : \"songs\"}",
      "a rock opera, still being written",
      "The rock opera is still being written, one song at a time, until the campaign ends.",
      "It's only a song",
      "Every track is sung by a character",
      "the songs are on the lyrics page",
      "Songs 1 to 3",
    ]) {
      expect(hardcodedCount(ok), ok).toBeUndefined();
    }
  });

  it("reads the sources the rule covers", () => {
    const read = new Set(copyTexts().map((f) => f.file));
    for (const path of [
      "band.config.json",
      "data/albums.json",
      "content/lyrics/orientation.md",
      "content/press/article.md",
      "content/p1-pages/home.json",
      "app/(site)/about/page.tsx",
      "components/puck/band/catalog-blocks.tsx",
      "lib/site/album-meta.ts",
      "CLAUDE.md",
      "CONTENT.md",
    ]) {
      expect(read, path).toContain(path);
    }
  });

  it("finds nothing in the config, content, data, page and component sources or docs", () => {
    const hits = copyTexts().flatMap(({ file, text }) => {
      const hit = hardcodedCount(text);
      return hit ? [`${file}: "${hit}"`] : [];
    });
    expect(hits, "a number of songs is hard-coded; say \"a rock opera, still being written\" or compute it from the data").toEqual([]);
  });
});
