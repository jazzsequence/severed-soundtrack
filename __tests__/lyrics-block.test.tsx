import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LyricsBlock } from "../design-system/components/LyricsBlock";

describe("LyricsBlock glosses", () => {
  it("shows each note beside its line, romaji then English", () => {
    const html = renderToStaticMarkup(
      <LyricsBlock title="T" sections={[{ label: "Chorus", lines: ["It hurts", "(いたい)"], notes: [undefined, { romaji: "itai", english: "it hurts" }] }]} />,
    );
    expect(html).toContain("(いたい)");
    expect(html).toMatch(/<span lang="ja-Latn" class="italic">itai<\/span> · it hurts/);
  });

  it("leaves a song with no glosses as plain lines in the narrow column", () => {
    const html = renderToStaticMarkup(<LyricsBlock title="T" sections={[{ label: "Verse 1", lines: ["one", "two"] }]} />);
    expect(html).toContain("max-w-xl");
    expect(html).not.toContain("max-w-3xl");
    expect(html).toContain("one\ntwo");
  });

  it("widens the page only for a song that has glosses", () => {
    const html = renderToStaticMarkup(<LyricsBlock title="T" sections={[{ label: "A", lines: ["x"], notes: [{ romaji: "r", english: "e" }] }]} />);
    expect(html).toContain("max-w-3xl");
  });
});

describe("LyricsBlock notes", () => {
  const sections = [{ label: "Verse", lines: ["one"] }];

  it("renders the notes between the title and the lyrics, whatever the children are", () => {
    const html = renderToStaticMarkup(
      <LyricsBlock
        title="Green Carpet"
        notes={
          <>
            <p>First paragraph.</p>
            <p>
              Second with <a href="/handout">a link</a>.
            </p>
          </>
        }
        sections={sections}
      />,
    );
    expect(html).toContain("<p>First paragraph.</p>");
    expect(html).toContain('<a href="/handout">a link</a>');
    expect(html.indexOf("Green Carpet")).toBeLessThan(html.indexOf("First paragraph."));
    expect(html.indexOf("First paragraph.")).toBeLessThan(html.indexOf("Verse"));
    expect(html.indexOf("</header>")).toBeGreaterThan(html.indexOf("Second with"));
  });

  it("accepts plain text and leaves the notes out when there are none", () => {
    expect(renderToStaticMarkup(<LyricsBlock title="T" notes="Just a line." sections={sections} />)).toContain("Just a line.");
    for (const notes of [undefined, null, false, ""]) {
      expect(renderToStaticMarkup(<LyricsBlock title="T" notes={notes} sections={sections} />)).not.toContain("border-accent");
    }
  });

  it("keeps the notes at a reading measure on the wide, glossed page", () => {
    const html = renderToStaticMarkup(<LyricsBlock title="T" notes={<p>n</p>} sections={[{ label: "A", lines: ["x"], notes: [{ romaji: "r", english: "e" }] }]} />);
    expect(html).toContain("max-w-3xl");
    expect(html).toMatch(/class="[^"]*max-w-prose[^"]*"><p>n<\/p>/);
  });
});
