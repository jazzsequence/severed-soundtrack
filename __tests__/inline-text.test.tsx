import { extractDescriptors } from "@pantheon-systems/puck-css/registry-sync";
import { describe, expect, it } from "vitest";

import { inlineText, inlineTextarea, plainText } from "../lib/inline-text";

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
