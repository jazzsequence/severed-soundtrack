import { existsSync, readFileSync } from "node:fs";

import { expect, test } from "@playwright/test";

import { features } from "./helpers/config";

// Read as a file: Playwright's ESM loader rejects a bare JSON import (see helpers/config.ts).
const albums = JSON.parse(readFileSync("data/albums.json", "utf8")) as { slug: string; tracks: { slug: string; title: string; voice?: string }[] }[];
const severed = albums.find((a) => a.slug === "severed")!;
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Who sings each track comes from data/albums.json; these check it reaches every page that names a track. */
test.describe("voices", () => {
  test("the track list under each title on the album page", async ({ page }) => {
    await page.goto("/albums/severed");
    for (const t of severed.tracks.filter((track) => track.voice)) {
      // The title is its own paragraph and the voice is the next one, so the row's text runs title then voice
      // (separate blocks add no whitespace to the text content).
      const row = page.getByRole("listitem").filter({ has: page.getByText(t.title, { exact: true }) });
      await expect(row, t.slug).toContainText(new RegExp(`${escape(t.title)}\\s*${escape(t.voice!)}`));
    }
  });

  test("the track list on the listen page", async ({ page }) => {
    await page.goto("/listen");
    const first = severed.tracks[0];
    await expect(page.getByRole("listitem").filter({ has: page.getByText(first.title, { exact: true }) })).toContainText(first.voice!);
  });

  // The page, and the P1 version of it the test-only route renders from content/p1-pages/lyrics.json.
  for (const route of ["/lyrics", "/e2e-fixtures/lyrics"]) {
    test(`the lyrics index (${route}) under each song's title`, async ({ page }) => {
      test.skip(!features.lyrics, "the lyrics section is off");
      await page.goto(route);
      for (const t of severed.tracks.filter((track) => track.voice && existsSync(`content/lyrics/${track.slug}.md`))) {
        await expect(page.locator(`main a[href="/lyrics/${t.slug}"]`), t.slug).toContainText(t.voice!);
      }
      // The voice comes after the title, so the row still opens with the song.
      const cold = severed.tracks.find((t) => t.slug === "cold-boot")!;
      await expect(page.locator('main a[href="/lyrics/cold-boot"]')).toContainText(new RegExp(`${escape(cold.title)}\\s*${escape(cold.voice!)}`));
    });
  }

  // Where the voice sits on a lyric page is the design system's to change, so this only asks that the song's page names it.
  // These two voices are not words that appear in their song's lyrics, so a pass means the voice was rendered.
  for (const slug of ["cold-boot", "mou-ii-kai"]) {
    test(`a lyric page (/lyrics/${slug})`, async ({ page }) => {
      test.skip(!features.lyrics, "the lyrics section is off");
      const track = severed.tracks.find((t) => t.slug === slug)!;
      await page.goto(`/lyrics/${slug}`);
      await expect(page.locator("main article")).toContainText(track.voice!);
    });
  }
});
