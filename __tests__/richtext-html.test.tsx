import { Suspense, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { richtextHtml, richtextIsBlank } from "../lib/richtext-html";

// What Puck hands a block for a rich text field on the public page: the renderer, inside Suspense, holding the stored HTML.
const Renderer = (_: { content: string }) => null;
const publicNode = (content: string) => (
  <Suspense fallback={null}>
    <Renderer content={content} />
  </Suspense>
);
// What it hands over while the page is being edited: the inline editor, which carries `value`, not `content`.
const Editor = (_: { value: string }) => null;

describe("richtextHtml", () => {
  it("reads a stored string, and the string inside the element Puck builds on the public page", () => {
    expect(richtextHtml("<p>Words</p>")).toBe("<p>Words</p>");
    expect(richtextHtml(publicNode("<p>Words</p>"))).toBe("<p>Words</p>");
  });

  it("cannot read anything else", () => {
    expect(richtextHtml(<Editor value="<p>Words</p>" />)).toBeUndefined();
    expect(richtextHtml(<hr />)).toBeUndefined();
    expect(richtextHtml(3)).toBeUndefined();
  });
});

describe("richtextIsBlank", () => {
  it("is true for no value and for HTML with no text", () => {
    for (const notes of [undefined, null, false, "", "  ", "<p></p>", "<p><br></p>", "<p>&nbsp;</p>", "<p> </p><p></p>"] as ReactNode[]) expect(richtextIsBlank(notes), String(notes)).toBe(true);
  });

  it("is false for text, and for a value it cannot read the HTML of", () => {
    expect(richtextIsBlank("<p>Words</p>")).toBe(false);
    expect(richtextIsBlank("plain words")).toBe(false);
    expect(richtextIsBlank(<div>already rendered</div>)).toBe(false);
  });

  it("looks through the public page's renderer, so an empty field there is blank and a written one is not", () => {
    expect(richtextIsBlank(publicNode(""))).toBe(true);
    expect(richtextIsBlank(publicNode("<p></p>"))).toBe(true);
    expect(richtextIsBlank(publicNode("<p>Words</p>"))).toBe(false);
  });

  it("treats the editor's element as present, so an empty field stays on the canvas to be typed in", () => {
    expect(richtextIsBlank(<Editor value="" />)).toBe(false);
  });
});
