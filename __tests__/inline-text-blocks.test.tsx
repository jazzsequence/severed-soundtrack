import { Render, type Data } from "@puckeditor/core";
import { extractDescriptors } from "@pantheon-systems/puck-css/registry-sync";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { articleBlock, buttonRowBlock, heroBlock, sectionHeadingBlock } from "../components/puck/band/content-blocks";
import { pageHeadingBlock } from "../components/puck/band/page-heading-block";
import config from "../puck.config";

// The blocks whose words are typed on the page. On the public page their props are strings, exactly as saved before; in the editor Puck
// hands each one an editable element instead, which these stand in for.
const page = (type: string, props: object): Data => ({ root: { props: {} }, content: [{ type, props: { id: `${type}-1`, ...props } }] }) as Data;
const html = (type: string, props: object) => renderToStaticMarkup(<Render config={config} data={page(type, props)} />);
const el = (name: string) => <span data-field={name} />;

describe("a page saved before these fields were typed on the page", () => {
  it("renders each block with the words it always had, in the markup it always had", () => {
    const hero = html("HeroBlock", { imageUrl: "/images/a.png", kicker: "K", title: "T", blurb: "B", actions: [{ label: "Go", href: "/go", style: "outline" }] });
    expect(hero).toContain('<p class="font-kicker text-3xl text-accent">K</p>');
    expect(hero).toContain(">T</h1>");
    expect(hero).toContain('<p class="max-w-xl text-lg text-text">B</p>');
    expect(hero).toContain(">Go</a>");

    const heading = html("PageHeadingBlock", { kicker: "K", title: "T", intro: "Intro" });
    expect(heading).toContain('<p class="font-kicker text-2xl text-accent">K</p>');
    expect(heading).toContain(">T</h1>");
    expect(heading).toContain('<p class="max-w-xl text-lg text-muted">Intro</p>');

    const section = html("SectionHeadingBlock", { kicker: "K", title: "T" });
    expect(section).toContain(">K</p>");
    expect(section).toContain(">T</h2>");

    expect(html("ArticleBlock", { kicker: "K", body: "<p>Words</p>" })).toContain('<p class="mb-2 font-kicker text-2xl text-accent">K</p>');
    expect(html("ButtonRowBlock", { actions: [{ label: "Go", href: "/go" }] })).toContain(">Go</a>");
  });

  it("keeps the fallbacks and the blank parts: no intro without words, a stand-in title, no empty button", () => {
    const heading = html("PageHeadingBlock", { kicker: "", title: "", intro: "" });
    expect(heading).toContain(">Page title</h1>");
    expect(heading).not.toContain("max-w-xl text-lg text-muted");
    expect(html("SectionHeadingBlock", { kicker: "", title: "" })).toContain(">Section</h2>");
    expect(html("ButtonRowBlock", { actions: [{ label: "", href: "/go" }, { label: "Go", href: "" }] })).not.toContain("<a ");
  });

  it("shows a line break typed into a blurb or intro, which a browser would otherwise show as a space", () => {
    expect(html("HeroBlock", { blurb: "One\nTwo" })).toContain('<span class="whitespace-pre-line">One\nTwo</span>');
    expect(html("PageHeadingBlock", { title: "T", intro: "One\nTwo" })).toContain('<span class="whitespace-pre-line">One\nTwo</span>');
  });
});

describe("in the editor, where each of those props is an editable element", () => {
  const render = (block: { render: (p: never) => React.ReactElement }, props: object) => renderToStaticMarkup(block.render(props as never));

  it("draws the elements where the words go, so an empty field is still there to click, and keeps the one h1", () => {
    const hero = render(heroBlock, { imageUrl: "/images/a.png", kicker: el("kicker"), title: el("title"), blurb: el("blurb"), actions: [{ label: el("go"), href: "/go" }] });
    for (const name of ["kicker", "title", "blurb", "go"]) expect(hero, name).toContain(`data-field="${name}"`);
    expect(hero.match(/<h1/g)).toHaveLength(1);
    const heading = render(pageHeadingBlock, { kicker: el("kicker"), title: el("title"), intro: el("intro") });
    for (const name of ["kicker", "title", "intro"]) expect(heading, name).toContain(`data-field="${name}"`);
    expect(heading.match(/<h1/g)).toHaveLength(1);
    const section = render(sectionHeadingBlock, { kicker: el("kicker"), title: el("title") });
    expect(section).toContain('data-field="title"');
    expect(section).not.toContain("Section</h2>");
    expect(render(articleBlock, { kicker: el("kicker"), body: "<p>x</p>" })).toContain('data-field="kicker"');
  });

  it("never prints an element as text", () => {
    const out = render(buttonRowBlock, { actions: [{ label: el("a"), href: "/a" }, { label: el("b"), href: "/a" }] });
    expect(out).not.toContain("[object Object]");
    expect(out.match(/<a /g)).toHaveLength(2);
  });

  it("gives buttons that share a link their own keys, since a label is no longer a string to key on", () => {
    // The server renderer does not warn about a repeated key, so the keys themselves are read off the element tree.
    const row = buttonRowBlock.render({ actions: [{ label: el("a"), href: "/a" }, { label: el("b"), href: "/a" }] });
    const keys = (Array.isArray(row.props.children) ? row.props.children : [row.props.children]).map((c: React.ReactElement) => c.key);
    expect(keys).toEqual(["0-/a", "1-/a"]);
  });
});

describe("the fields", () => {
  type Described = { name: string; type: string; arrayFields?: Described[] };
  const shape = (fields: Described[]): Record<string, unknown> =>
    Object.fromEntries(fields.map((f) => [f.name, f.arrayFields ? shape(f.arrayFields) : f.type]));
  const registered = (type: string) => shape((extractDescriptors(config).find((d) => d.name === type)?.fields ?? []) as Described[]);
  const actions = { label: "text", href: "text", style: "radio" };

  it("are still the plain text and textarea fields P1 has always been told about, so the registry needs no change", () => {
    expect(registered("HeroBlock")).toEqual({ imageUrl: "text", kicker: "text", title: "text", blurb: "textarea", actions });
    expect(registered("SectionHeadingBlock")).toEqual({ kicker: "text", title: "text" });
    expect(registered("PageHeadingBlock")).toEqual({ kicker: "text", title: "text", intro: "textarea" });
    expect(registered("ButtonRowBlock")).toEqual({ actions });
    expect(registered("ArticleBlock")).toEqual({ kicker: "text", body: "custom" });
  });

  it("are typed on the page, each with a placeholder to click, and the links and pictures stay in the panel", () => {
    const fields = (block: object) => (block as { fields: Record<string, { contentEditable?: boolean; placeholder?: string }> }).fields;
    for (const [block, names] of [
      [heroBlock, ["kicker", "title", "blurb"]],
      [sectionHeadingBlock, ["kicker", "title"]],
      [pageHeadingBlock, ["kicker", "title", "intro"]],
      [articleBlock, ["kicker"]],
    ] as const)
      for (const name of names) expect(fields(block)[name], name).toMatchObject({ contentEditable: true, placeholder: expect.any(String) });
    expect(fields(heroBlock).imageUrl.contentEditable).toBeUndefined();
    const item = (heroBlock.fields.actions as { arrayFields: Record<string, { contentEditable?: boolean }> }).arrayFields;
    expect(item.label.contentEditable).toBe(true);
    expect(item.href.contentEditable).toBeUndefined();
  });
});
