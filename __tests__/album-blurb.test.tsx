import { readFileSync } from "node:fs";
import path from "node:path";

import { extractDescriptors } from "@pantheon-systems/puck-css/registry-sync";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";

import { albumHeaderBlock, albumSectionBlock } from "../components/puck/band/catalog-blocks";
import { SiteDataProvider } from "../components/site/site-data";
import albums from "../data/albums.json";
import { buildP1Pages, readRepoContent } from "../lib/init/p1-pages";
import { getCatalog } from "../lib/site/catalog";
import { shows } from "../lib/site/tour";
import config from "../puck.config";

// The text under an album's title (the album header on /albums/<album>, the album section on /listen) is the catalog's, unless words
// are typed over it on the page. Nothing about a page saved before the field existed changes: no blurb is the catalog's blurb.
const album = albums[0];
let data: Parameters<typeof SiteDataProvider>[0]["initial"];
beforeAll(async () => {
  data = { albums: await getCatalog(), shows, lyrics: [] };
});

type Block = { render: (p: never) => React.ReactElement; fields: Record<string, { type: string; contentEditable?: boolean; placeholder?: string }>; defaultProps: Record<string, unknown> };
const cases: [string, Block, string][] = [
  ["the album header", albumHeaderBlock as unknown as Block, "max-w-xl text-lg text-muted"],
  ["the album section", albumSectionBlock as unknown as Block, "text-sm text-muted"],
];

// What Puck gives render for the field while editing: an InlineTextField with the stored words as `value` and the field's placeholder.
const Field = ({ value, placeholder }: { value?: string; placeholder?: string }) => <i data-value={value ?? ""} data-placeholder={placeholder} />;

describe.each(cases)("%s", (_name, block, paragraphClass) => {
  const render = (props: object) =>
    renderToStaticMarkup(<SiteDataProvider initial={data}>{block.render({ albumSlug: album.slug, ...props } as never)}</SiteDataProvider>);
  const paragraph = (children: React.ReactNode) => renderToStaticMarkup(<p className={paragraphClass}>{children}</p>);

  it("with no blurb is the catalog's, exactly as it was before the field existed", () => {
    expect(render({})).toContain(paragraph(album.blurb));
    expect(render({ blurb: "" })).toBe(render({}));
    expect(render({ blurb: "  \n " })).toBe(render({}));
    expect(render({ blurb: undefined })).toBe(render({}));
  });

  it("shows the words typed over it, with their line breaks, and nothing of the catalog's blurb", () => {
    expect(render({ blurb: "Typed." })).toContain(paragraph("Typed."));
    expect(render({ blurb: "Typed." })).not.toContain(album.blurb);
    expect(render({ blurb: "One\nTwo" })).toContain(paragraph(<span className="whitespace-pre-line">{"One\nTwo"}</span>));
  });

  it("in the editor shows the catalog's blurb as the placeholder of an empty field, so a click types over what visitors see", () => {
    const out = render({ blurb: <Field value="" placeholder="Static" /> });
    expect(out).toContain(renderToStaticMarkup(<i data-value="" data-placeholder={album.blurb} />));
    expect(out).not.toContain("Static");
  });

  it("in the editor leaves a field with words in it alone", () => {
    expect(render({ blurb: <Field value="Typed." placeholder="Static" /> })).toContain(renderToStaticMarkup(<i data-value="Typed." data-placeholder="Static" />));
  });

  it("has an optional blurb field typed on the page, empty by default, and never writes the catalog's text into the page's data", () => {
    expect(block.fields.blurb).toMatchObject({ type: "textarea", contentEditable: true, placeholder: expect.any(String) });
    expect(block.defaultProps.blurb).toBe("");
    // A resolveData that filled a blank blurb from the catalog would pin that text to the page once it is saved.
    expect(block).not.toHaveProperty("resolveData");
  });
});

describe("the pages P1 and the builder know about", () => {
  type Doc = { content: { type: string; props: Record<string, unknown> }[] };
  const designed = (type: string) =>
    ["albums-severed", "listen"].flatMap((f) => (JSON.parse(readFileSync(path.join(process.cwd(), "content", "p1-pages", `${f}.json`), "utf8")) as Doc).content.filter((b) => b.type === type));

  it("registers the blurb as a textarea on both blocks", () => {
    for (const type of ["AlbumHeaderBlock", "AlbumSectionBlock"]) {
      const fields = (extractDescriptors(config).find((d) => d.name === type)?.fields ?? []) as { name: string; type: string }[];
      expect(fields.find((f) => f.name === "blurb"), type).toMatchObject({ type: "textarea" });
    }
  });

  it("leaves the designed pages and the pages the builder makes without a blurb, which is the catalog's, so they say what the code pages say", () => {
    for (const type of ["AlbumHeaderBlock", "AlbumSectionBlock"]) {
      expect(designed(type).length, type).toBeGreaterThan(0);
      for (const b of designed(type)) expect(b.props, `${type} designed`).not.toHaveProperty("blurb");
      const built = buildP1Pages(readRepoContent(process.cwd(), "A biography.")).flatMap((p) => p.components).filter((c) => c.type === type);
      expect(built.length, type).toBeGreaterThan(0);
      for (const b of built) expect(b.props, `${type} built`).not.toHaveProperty("blurb");
    }
  });
});
