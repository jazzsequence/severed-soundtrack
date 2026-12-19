import { micromark } from "micromark";
import { describe, expect, it } from "vitest";

import { LEGACY_MARKDOWN, moveLegacyMarkdown, withoutLegacyMarkdown } from "../lib/legacy-markdown";

describe("moveLegacyMarkdown", () => {
  it("moves a page's Markdown into the rich text prop as the HTML it makes, and empties the old prop", () => {
    const out = moveLegacyMarkdown("ArticleBlock", { kicker: "Media", markdown: "## Short bio\n\nBorn in **Daly City**. [More](/bio)" });
    expect(out.body).toBe(micromark("## Short bio\n\nBorn in **Daly City**. [More](/bio)"));
    expect(out.markdown).toBe("");
    expect(out.kicker).toBe("Media");
  });

  it("treats a rich text prop with no words in it as empty", () => {
    expect(moveLegacyMarkdown("ArticleBlock", { body: "<p></p>", markdown: "Old." }).body).toBe("<p>Old.</p>");
    expect(moveLegacyMarkdown("ArticleBlock", { body: "<p>&nbsp;</p>", markdown: "Old." }).markdown).toBe("");
  });

  it("never overwrites words that are already in the rich text prop", () => {
    const props = { body: "<p>New</p>", markdown: "old" };
    expect(moveLegacyMarkdown("ArticleBlock", props)).toBe(props);
  });

  it("leaves a page with nothing to move, an unknown block and a second run exactly as they were", () => {
    const empty = { body: "", markdown: "  \n" };
    expect(moveLegacyMarkdown("ArticleBlock", empty)).toBe(empty);
    const none = { kicker: "" };
    expect(moveLegacyMarkdown("ArticleBlock", none)).toBe(none);
    const other = { markdown: "kept" };
    expect(moveLegacyMarkdown("HeroBlock", other)).toBe(other);
    const once = moveLegacyMarkdown("ArticleBlock", { markdown: "Words." });
    expect(moveLegacyMarkdown("ArticleBlock", once)).toBe(once);
  });
});

describe("withoutLegacyMarkdown", () => {
  it("sends the words as the rich text prop and never the old one", () => {
    expect(withoutLegacyMarkdown("ArticleBlock", { kicker: "", markdown: "Words." })).toEqual({ kicker: "", body: "<p>Words.</p>" });
    expect(withoutLegacyMarkdown("ArticleBlock", { body: "<p>New</p>", markdown: "old" })).toEqual({ body: "<p>New</p>" });
    expect(withoutLegacyMarkdown("ArticleBlock", { markdown: "" })).toEqual({});
  });

  it("passes any other block through", () => {
    const props = { title: "Hi", markdown: "kept" };
    expect(withoutLegacyMarkdown("HeroBlock", props)).toBe(props);
  });

  it("covers every block it knows, each moving from a different prop than it moves to", () => {
    for (const [type, { from, to }] of Object.entries(LEGACY_MARKDOWN)) {
      expect(from, type).not.toBe(to);
      expect(withoutLegacyMarkdown(type, { [from]: "Words." }), type).toEqual({ [to]: "<p>Words.</p>" });
    }
  });
});
