import { resolveDataTemplates, type RemoteDatasourceFetcherParams } from "@pantheon-systems/puck-css/server";
import { Render, type Data } from "@puckeditor/core";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { notesAreBlank, songLyricsBlock, toSections } from "../components/puck/band/song-lyrics-block";
import { LYRIC_FETCHERS } from "../lib/lyric-datasource";
import { trackVoice } from "../lib/site/catalog";
import config from "../puck.config";

const page = (props: object): Data => ({ root: { props: {} }, content: [{ type: "SongLyricsBlock", props: { id: "song-1", ...props } }] }) as Data;
const html = (props: object) => renderToStaticMarkup(<Render config={config} data={page(props)} />);
const sections = [
  { label: "Verse 1", lines: ["first line", "second line"] },
  { label: "Chorus", lines: ["hey", "(いたい)"], notes: [null, { romaji: "itai", english: "it hurts" }] },
];

describe("the Song lyrics block", () => {
  it("is offered in the band category and registered under the same name", () => {
    expect((config.categories as { band: { components: string[] } }).band.components).toContain("SongLyricsBlock");
    expect((config.components as Record<string, unknown>).SongLyricsBlock).toBe(songLyricsBlock);
  });

  it("starts out bound to the lyric datasource, so dropping it on a /lyrics/:slug page just works", () => {
    expect(songLyricsBlock.defaultProps).toEqual({
      title: "{{ lyric.title }}",
      voice: "{{ lyric.voice }}",
      album: "{{ lyric.albumTitle }}",
      sections: "{{ lyric.sections }}",
      notes: "",
    });
  });

  it("takes the notes as rich text on the page, with no way to make a heading or a quote", () => {
    const notes = songLyricsBlock.fields.notes as { type: string; contentEditable?: boolean; options?: Record<string, unknown> };
    expect(notes.type).toBe("richtext");
    expect(notes.contentEditable).toBe(true);
    expect(notes.options).toMatchObject({ heading: false, blockquote: false });
  });

  it("fills in from a song through the datasource, the way a /lyrics/:slug template is", async () => {
    const params: RemoteDatasourceFetcherParams = { searchParams: {}, urlParams: { slug: "green-carpet" }, savedPreviewParams: {}, fetchImpl: vi.fn() as unknown as typeof fetch };
    const resolved = await resolveDataTemplates(page(songLyricsBlock.defaultProps), { lyric: await LYRIC_FETCHERS[0].fetch(params) });
    const out = renderToStaticMarkup(<Render config={config} data={resolved} />);
    expect(out).toContain("Green Carpet");
    expect(out).toContain(trackVoice("green-carpet")!);
    expect(out).toContain("He flies into the monitor");
    // The voice stands in for the album above the title: one kicker, not two.
    expect(out.match(/font-kicker/g)).toHaveLength(1);
    expect(out.match(/<h1/g)).toHaveLength(1);
  });

  it("renders the title, the voice and every section it is given", () => {
    const out = html({ title: "Green Carpet", voice: "The Narrator", album: "Severed", sections });
    expect(out).toMatch(/<p class="[^"]*font-kicker[^"]*">The Narrator<\/p>/);
    expect(out).toContain("Green Carpet</h1>");
    expect(out).toContain("first line\nsecond line");
    expect(out).toContain("Chorus</h2>");
    expect(out).toMatch(/<span lang="ja-Latn" class="italic">itai<\/span> · it hurts/);
    expect(out).not.toContain("Severed");
  });

  it("shows the album above the title only when there is no voice", () => {
    const out = html({ title: "T", voice: "", album: "Severed", sections });
    expect(out).toMatch(/font-kicker[^>]*>Severed<\/p>/);
  });

  it("shows no lyrics, and does not throw, while the sections are still the binding's text or the song has none", () => {
    for (const value of ["{{ lyric.sections }}", "", undefined, null, 3, {}]) {
      const out = html({ title: "T", sections: value });
      expect(out).toContain("T</h1>");
      expect(out).not.toContain("<section");
    }
  });

  describe("the notes", () => {
    it("sit between the title and the lyrics, links and paragraphs intact", () => {
      const out = html({ title: "Green Carpet", sections, notes: '<p>First paragraph.</p><p>Second, with <a href="/lyrics">a link</a>.</p>' });
      expect(out).toContain("First paragraph.");
      expect(out).toContain('<a href="/lyrics">a link</a>');
      expect(out.indexOf("Green Carpet")).toBeLessThan(out.indexOf("First paragraph."));
      expect(out.indexOf("First paragraph.")).toBeLessThan(out.indexOf("first line"));
      expect(out).toContain("border-accent");
    });

    it.each([["nothing", undefined], ["an empty string", ""], ["an empty paragraph", "<p></p>"], ["a paragraph of spaces", "<p>&nbsp; </p><p><br></p>"]])(
      "leave out the slot when the field holds %s",
      (_name, notes) => {
        const out = html({ title: "T", sections, notes });
        expect(out).not.toContain("border-accent");
        expect(out).toContain("first line");
      },
    );

    it("stay on the page in the editor even when empty, because that is where they are typed", () => {
      const out = renderToStaticMarkup(<>{songLyricsBlock.render({ title: "T", sections, notes: "<p></p>", puck: { isEditing: true } })}</>);
      expect(out).toContain("border-accent");
    });

    it("are sanitised when they arrive as a stored string", () => {
      const out = renderToStaticMarkup(<>{songLyricsBlock.render({ title: "T", sections, notes: '<p onclick="x()">Kept</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a>' })}</>);
      expect(out).toContain("Kept");
      expect(out).not.toMatch(/<script|onclick|javascript:/);
    });
  });
});

describe("toSections", () => {
  it("keeps a lyric's sections, turning the datasource's null (a line with no gloss) into no note", () => {
    expect(toSections(sections)).toEqual([
      { label: "Verse 1", lines: ["first line", "second line"] },
      { label: "Chorus", lines: ["hey", "(いたい)"], notes: [undefined, { romaji: "itai", english: "it hurts" }] },
    ]);
  });

  it("leaves a section with no usable gloss as plain lines", () => {
    expect(toSections([{ label: "A", lines: ["x"], notes: [null] }, { label: "B", lines: ["y"], notes: [{ romaji: "r" }] }])).toEqual([
      { label: "A", lines: ["x"] },
      { label: "B", lines: ["y"] },
    ]);
  });

  it("blanks what is not text rather than moving the lines after it, so a gloss stays beside its line", () => {
    expect(toSections([{ label: 4, lines: ["a", null, "c"], notes: [null, null, { romaji: "r", english: "e" }] }])).toEqual([
      { label: "", lines: ["a", "", "c"], notes: [undefined, undefined, { romaji: "r", english: "e" }] },
    ]);
  });

  it("drops entries that are not sections", () => {
    expect(toSections([null, "x", 3, {}, { label: "no lines" }, { label: "ok", lines: [] }])).toEqual([{ label: "ok", lines: [] }]);
  });

  it("gives nothing for a value that is not a list", () => {
    for (const value of ["{{ lyric.sections }}", "", undefined, null, 1, {}]) expect(toSections(value)).toEqual([]);
  });
});

describe("notesAreBlank", () => {
  it("is true for no value and for HTML with no text", () => {
    for (const notes of [undefined, null, false, "", "  ", "<p></p>", "<p><br></p>", "<p>&nbsp;</p>", "<p> </p><p></p>"] as ReactNode[]) expect(notesAreBlank(notes), String(notes)).toBe(true);
  });

  it("is false for text, and for a value it cannot read the HTML of", () => {
    expect(notesAreBlank("<p>Words</p>")).toBe(false);
    expect(notesAreBlank("plain words")).toBe(false);
    expect(notesAreBlank(<div>already rendered</div>)).toBe(false);
  });
});
