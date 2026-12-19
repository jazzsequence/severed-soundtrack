import { Render, type Data } from "@puckeditor/core";
import { extractDescriptors } from "@pantheon-systems/puck-css/registry-sync";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { imageTextBlock } from "../components/puck/band/image-text-block";
import config from "../puck.config";

const page = (props: object): Data => ({ root: { props: {} }, content: [{ type: "ImageTextBlock", props: { id: "about-1", ...props } }] }) as Data;
const html = (props: object) => renderToStaticMarkup(<Render config={config} data={page(props)} />);

// How a page saved when the text was a Markdown box looks: the words are in `body`.
const LEGACY = { kicker: "About", title: "The Band", titleLevel: "h1", imageSide: "left", body: "First paragraph.\n\nSecond [link](/tour) paragraph.\n" };
const LEGACY_WORDS =
  '<div class="space-y-4 text-lg leading-8 text-muted [&amp;_a]:text-accent-3 [&amp;_a]:underline [&amp;_a]:underline-offset-4"><p>First paragraph.</p>\n<p>Second <a href="/tour">link</a> paragraph.</p></div>';

describe("the Image and text block", () => {
  it("renders a page saved with the Markdown text exactly as it did before the text was rich text", () => {
    const out = html(LEGACY);
    expect(out).toContain(LEGACY_WORDS);
    expect(out).toContain('<p class="font-kicker text-3xl text-accent">About</p>');
    expect(out).toContain(">The Band</h1>");
  });

  it("renders the rich text, with its links and lists, and not the old Markdown when there is text", () => {
    const out = html({ ...LEGACY, text: '<p>New <strong>words</strong> and <a href="/tour">a link</a>.</p><ul><li>One</li><li>Two</li></ul>', body: "Old words." });
    expect(out).toContain('<p>New <strong>words</strong> and <a href="/tour">a link</a>.</p>');
    expect(out).toContain("<ul><li>One</li><li>Two</li></ul>");
    expect(out).toContain("[&amp;_ul]:list-disc");
    expect(out).not.toContain("Old words.");
  });

  it("sanitises stored HTML handed over as a string: a script link is dropped", () => {
    // Puck hands render a node, not a string, so this is the string path only (the public page sanitises before it gets here).
    const out = renderToStaticMarkup(imageTextBlock.render({ text: '<p><a href="javascript:alert(1)">x</a><script>bad()</script>ok</p>' }));
    expect(out).not.toContain("javascript:");
    expect(out).not.toContain("<script");
    expect(out).toContain("ok");
  });

  it("falls back to the old Markdown while the rich text has no words, and draws no text box when neither has any", () => {
    expect(html({ ...LEGACY, text: "<p></p>" })).toContain(LEGACY_WORDS);
    expect(html({ ...LEGACY, text: "" })).toContain(LEGACY_WORDS);
    const none = html({ kicker: "About", title: "The Band", text: "<p></p>", body: "" });
    expect(none).not.toContain("text-lg leading-8");
    expect(none).toContain(">The Band</h2>");
  });

  describe("resolveData", () => {
    const resolve = (props: object) => (imageTextBlock.resolveData as (d: { props: object }) => { props: Record<string, unknown> })({ props }).props;

    it("moves the Markdown into the Text field as the same words, when the page is opened in the editor", () => {
      const out = resolve(LEGACY);
      expect(out.text).toBe('<p>First paragraph.</p>\n<p>Second <a href="/tour">link</a> paragraph.</p>\n');
      expect(out.body).toBe("");
      expect(out).toMatchObject({ kicker: "About", title: "The Band", titleLevel: "h1" });
    });

    it("never overwrites text that is already there, and does nothing a second time", () => {
      const typed = { text: "<p>Typed</p>", body: "old" };
      expect(resolve(typed)).toBe(typed);
      const once = resolve(LEGACY);
      expect(resolve(once)).toBe(once);
      expect(resolve({ text: "", body: "" })).toEqual({ text: "", body: "" });
    });
  });

  describe("in the editor", () => {
    // Puck hands render an editable element where the public page gets a string.
    const el = (name: string) => <span data-field={name} />;
    const editing = renderToStaticMarkup(
      imageTextBlock.render({
        imageUrl: "/images/a.png",
        imageAlt: "",
        titleLevel: "h1",
        kicker: el("kicker"),
        title: el("title"),
        text: el("text"),
        ctaLabel: el("cta"),
        ctaHref: "/tour",
      }),
    );

    it("draws each editable element where the words go, so there is something to click even when a field is empty", () => {
      for (const name of ["kicker", "title", "text", "cta"]) expect(editing, name).toContain(`data-field="${name}"`);
      expect(editing.match(/<h1/g)).toHaveLength(1);
    });

    it("never turns an element into text: no [object Object] in the picture's description", () => {
      expect(editing).not.toContain("[object Object]");
      expect(editing).toContain('aria-label="View larger: Photo"');
    });
  });

  describe("fields", () => {
    const fields = imageTextBlock.fields as Record<string, { type: string; contentEditable?: boolean; placeholder?: string; options?: unknown }>;

    it("has the label, title, text and button label typed on the page, each with a placeholder to click, and the rest in the panel", () => {
      for (const name of ["kicker", "title", "ctaLabel"]) expect(fields[name], name).toMatchObject({ type: "text", contentEditable: true, placeholder: expect.any(String) });
      expect(fields.text).toMatchObject({ type: "richtext", contentEditable: true });
      for (const name of ["imageUrl", "imageAlt", "imageSide", "titleLevel", "ctaHref"]) expect(fields[name].contentEditable, name).toBeUndefined();
    });

    it("has no heading in the text, because the title is the heading, and no longer has the Markdown field", () => {
      expect(fields.text.options).toMatchObject({ heading: false, blockquote: false });
      expect(Object.keys(fields)).not.toContain("body");
    });

    it("is registered with P1 as rich text under `text`, and the old `body` is not a field the registry knows", () => {
      const registered = extractDescriptors(config as never).find((d) => d.name === "ImageTextBlock");
      const names = ((registered?.fields ?? []) as { name: string }[]).map((f) => f.name);
      expect(names).toContain("text");
      expect(names).not.toContain("body");
    });
  });
});
