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
