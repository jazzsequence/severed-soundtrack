import { extractDescriptors } from "@pantheon-systems/puck-css/registry-sync";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { inlineText, inlineTextarea, plainText, textOrFallback, withLineBreaks } from "../lib/inline-text";

describe("inlineText and inlineTextarea", () => {
  it("are text fields that are typed on the page, with a placeholder so an empty one can be clicked", () => {
    expect(inlineText("Title", "Title")).toEqual({ type: "text", label: "Title", placeholder: "Title", contentEditable: true });
    expect(inlineTextarea("Intro", "Intro")).toEqual({ type: "textarea", label: "Intro", placeholder: "Intro", contentEditable: true });
  });

  it("are registered with P1 as the plain text and textarea fields they replace, so the registry sees no change", () => {
    const block = (fields: object) => ({ components: { Probe: { fields, defaultProps: {}, render: () => null } } });
    const registered = (fields: object) => extractDescriptors(block(fields) as never)[0].fields;
    expect(registered({ a: inlineText("A", "a"), b: inlineTextarea("B", "b") })).toEqual(
      registered({ a: { type: "text", label: "A" }, b: { type: "textarea", label: "B" } }),
    );
  });
});

describe("plainText", () => {
  it("is the string itself, and nothing for the editable element the editor passes in its place", () => {
    expect(plainText("Words")).toBe("Words");
    expect(plainText("")).toBe("");
    expect(plainText(<span>Words</span>)).toBe("");
    expect(plainText(undefined)).toBe("");
  });
});

// What Puck gives render for an inlineText/inlineTextarea field while editing: an InlineTextField carrying the stored words as `value`
// and the field's `placeholder`. A stand-in with the same props, so the test does not depend on Puck's internals.
const Field = ({ value, placeholder }: { value?: string; placeholder?: string }) => <i data-value={value ?? ""} data-placeholder={placeholder} />;
const html = (node: React.ReactNode) => renderToStaticMarkup(<p>{node}</p>);

describe("textOrFallback", () => {
  it("is the words typed on the public page, and the fallback when there are none (a typed space is none)", () => {
    expect(textOrFallback("Mine", "Catalog")).toBe("Mine");
    for (const blank of ["", "  \n ", undefined, null]) expect(textOrFallback(blank, "Catalog"), String(blank)).toBe("Catalog");
  });

  it("keeps the editable element as it is once it has words", () => {
    const typed = <Field value="Mine" placeholder="Static" />;
    expect(textOrFallback(typed, "Catalog")).toBe(typed);
    expect(html(textOrFallback(typed, "Catalog"))).toContain('data-value="Mine" data-placeholder="Static"');
  });

  it("shows the fallback as the placeholder of an empty element, without writing anything into the page's data", () => {
    for (const empty of [<Field key="a" value="" placeholder="Static" />, <Field key="b" placeholder="Static" />, <Field key="c" value="  " placeholder="Static" />]) {
      const out = textOrFallback(empty, "Catalog");
      expect(out).not.toBe(empty);
      expect(html(out)).toContain('data-placeholder="Catalog"');
      expect(html(out)).not.toContain("Static");
    }
  });
});

describe("withLineBreaks", () => {
  it("leaves a string with no break exactly as it was, so a page without one has the markup it always had", () => {
    expect(withLineBreaks("One line")).toBe("One line");
    expect(withLineBreaks("")).toBe("");
    expect(withLineBreaks(undefined)).toBeUndefined();
  });

  it("keeps the breaks of a string that has one, and of the editor's element, which may get one at any time", () => {
    expect(html(withLineBreaks("a\nb"))).toBe('<p><span class="whitespace-pre-line">a\nb</span></p>');
    expect(html(withLineBreaks(<Field value="x" />))).toContain('class="whitespace-pre-line"');
  });
});
