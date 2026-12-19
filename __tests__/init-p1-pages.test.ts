import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { extractDescriptors } from "@pantheon-systems/puck-css/registry-sync";
import { micromark } from "micromark";
import { afterAll, describe, expect, it } from "vitest";

import config from "../puck.config";
import { buildP1Pages, checkPublicImage, describeP1Pages, p1PagesProblem, readBioFile, readRepoContent, withoutTour, type Block, type P1PageInput, type PageDoc } from "../lib/init/p1-pages";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel: string) => readFileSync(resolve(root, rel), "utf-8");
const doc = (title: string, content: Block[] = []): PageDoc => ({ path: "/x", root: { props: { title, description: `${title} description` } }, content });

// A band that is not the placeholder, so nothing here depends on the repo's own content.
const input = (over: Partial<P1PageInput> = {}): P1PageInput => ({
  band: { name: "Cinder & Vale", description: "A duo." },
  features: { tour: true, merch: true, lyrics: true, map: true, press: true, pressKit: true },
  albums: [
    { slug: "ash", title: "Ash", featured: false },
    { slug: "embers", title: "Embers", featured: true, gallery: [{ src: "/images/back.png", alt: "Back cover" }, { src: "/images/inner.png", alt: "Inner" }] },
  ],
  shows: [{ id: "a-2027-01-01", date: "2027-01-01", city: "Denver, CO", venue: "Hall", address: "1 Main St", doors: "8 PM", price: 20, status: "on-sale", lat: 1, lon: 2, secret: "not a show field" }],
  merch: [{ name: "Tee", price: "$25", image: "/images/tee.png" }],
  pressArticle: "## **A Title**\n\n### ***A standfirst.***\n\nBody text.\n",
  fixtures: {
    home: doc("Home", [
      { type: "HeroBlock", props: { id: "HeroBlock-1", title: "Old", actions: [{ label: "Tour dates", href: "/tour" }, { label: "Listen", href: "/listen" }] } },
      { type: "TourPreviewBlock", props: { id: "TourPreviewBlock-2" } },
      { type: "AlbumGridBlock", props: { id: "AlbumGridBlock-3" } },
    ]),
    albums: doc("Albums", [{ type: "AlbumGridBlock", props: { id: "AlbumGridBlock-4" } }]),
    lyrics: doc("Lyrics", [{ type: "LyricsIndexBlock", props: { id: "LyricsIndexBlock-5" } }]),
    privacy: doc("Privacy", [{ type: "ArticleBlock", props: { id: "ArticleBlock-6", markdown: "# Privacy" } }]),
  },
  ...over,
});
const byPath = (pages: ReturnType<typeof buildP1Pages>) => Object.fromEntries(pages.map((p) => [p.path, p]));

/** A designed page's Article as the builder must send it: the registered block has `body` (HTML), not the legacy `markdown`. */
const asRegistered = (blocks: Block[]): Block[] =>
  blocks.map(({ type, props }) => {
    const { id: _id, markdown, ...rest } = props;
    return { type, props: type === "ArticleBlock" && typeof markdown === "string" ? { ...rest, body: micromark(markdown) } : rest };
  });

describe("buildP1Pages", () => {
  it("makes a page for every route, one per album, with P1's document paths", () => {
    const pages = buildP1Pages(input());
    expect(pages.map((p) => p.path)).toEqual(["/", "/albums", "/albums/ash", "/albums/embers", "/listen", "/lyrics", "/tour", "/merch", "/about", "/press", "/privacy"]);
    expect(pages.map((p) => p.documentPath)).toEqual(["/", "albums", "albums/ash", "albums/embers", "listen", "lyrics", "tour", "merch", "about", "press", "privacy"]);
  });

  it("leaves out the sections that are switched off, and the tour button with them", () => {
    const pages = byPath(buildP1Pages(input({ features: { tour: false, merch: false, lyrics: false, map: false, press: false, pressKit: false } })));
    for (const gone of ["/tour", "/merch", "/lyrics", "/press"]) expect(pages, gone).not.toHaveProperty([gone]);
    expect(pages["/"].components.map((c) => c.type)).not.toContain("TourPreviewBlock");
    expect((pages["/"].components[0].props.actions as { href: string }[]).map((a) => a.href)).toEqual(["/listen"]);
    expect(pages["/about"].components[0].props).not.toHaveProperty("ctaHref");
    for (const kept of ["/", "/albums", "/albums/ash", "/listen", "/about", "/privacy"]) expect(pages, kept).toHaveProperty([kept]);
  });

  it("names the featured album in the home hero, as the code version does", () => {
    expect(byPath(buildP1Pages(input()))["/"].components[0].props.title).toBe("Embers");
    const none = input({ albums: [{ slug: "ash", title: "Ash" }] });
    expect(byPath(buildP1Pages(none))["/"].components[0].props.title).toBe("Ash");
  });

  it("builds each album's page, with its gallery only when it has one", () => {
    const pages = byPath(buildP1Pages(input()));
    expect(pages["/albums/ash"].components.map((c) => c.type)).toEqual(["AlbumHeaderBlock", "TrackListBlock"]);
    const embers = pages["/albums/embers"].components;
    expect(embers.map((c) => c.type)).toEqual(["AlbumHeaderBlock", "ImageGalleryBlock", "TrackListBlock"]);
    expect(embers[0].props).toMatchObject({ albumSlug: "embers" });
    expect(embers[1].props).toEqual({ columns: "2", items: [{ imageUrl: "/images/back.png", alt: "Back cover" }, { imageUrl: "/images/inner.png", alt: "Inner" }] });
    expect(byPath(buildP1Pages(input()))["/listen"].components.filter((c) => c.type === "AlbumSectionBlock").map((c) => c.props.albumSlug)).toEqual(["ash", "embers"]);
  });

  it("carries the band's own shows and merch, and only the fields the blocks have", () => {
    const pages = byPath(buildP1Pages(input()));
    const items = pages["/tour"].components[1].props.items as Record<string, unknown>[];
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ id: "a-2027-01-01", city: "Denver, CO", status: "on-sale", price: 20 });
    expect(items[0]).not.toHaveProperty("secret");
    expect(pages["/merch"].components[1].props.items).toEqual([{ name: "Tee", price: "$25", imageUrl: "/images/tee.png" }]);
  });

  it("builds the About page from the text it is given, and says when it only has the description", () => {
    const withBio = byPath(buildP1Pages(input({ bio: "Two people, one van." })))["/about"];
    expect(withBio.components[0].props).toMatchObject({ text: "<p>Two people, one van.</p>", title: "Cinder & Vale", titleLevel: "h1" });
    // The block's registered prop is the rich text `text`; the old Markdown `body` is not a field, and create_page refuses it.
    expect(withBio.components[0].props).not.toHaveProperty("body");
    expect(withBio.notes).toEqual([]);
    const without = byPath(buildP1Pages(input()))["/about"];
    expect(without.components[0].props.text).toBe("<p>A duo.</p>");
    expect(without.notes[0]).toMatch(/only the band description/);
  });

  it("keeps the template portrait on the About page unless it is given an image", () => {
    expect(byPath(buildP1Pages(input({ bio: "Text." })))["/about"].components[0].props).toMatchObject({ imageUrl: "/images/band-portrait.png", imageAlt: "Cinder & Vale, portrait" });
  });

  it("puts the About image and its description on the About page, and nowhere else", () => {
    const pages = buildP1Pages(input({ bio: "Text.", image: { src: "/images/poster.jpg", alt: "A poster of two people by a van." } }));
    expect(byPath(pages)["/about"].components[0].props).toMatchObject({ imageUrl: "/images/poster.jpg", imageAlt: "A poster of two people by a van.", text: "<p>Text.</p>" });
    expect(byPath(pages)["/about"].notes).toEqual([]);
    expect(JSON.stringify(pages.filter((p) => p.path !== "/about"))).not.toContain("poster.jpg");
  });

  it("says when the About image has no description, and does not make one up", () => {
    const about = byPath(buildP1Pages(input({ bio: "Text.", image: { src: "/images/poster.jpg" } })))["/about"];
    expect(about.components[0].props).toMatchObject({ imageUrl: "/images/poster.jpg", imageAlt: "" });
    expect(about.notes).toHaveLength(1);
    expect(about.notes[0]).toMatch(/image has no description/);
    // Still no biography: both notes are there when neither the text nor the description was given.
    expect(byPath(buildP1Pages(input({ image: { src: "/images/poster.jpg" } })))["/about"].notes).toHaveLength(2);
  });

  it("turns the press article into the page's heading, standfirst and metadata", () => {
    const press = byPath(buildP1Pages(input()))["/press"];
    expect(press.title).toBe("A Title");
    expect(press.description).toBe("A standfirst.");
    expect(press.components[0].props).toEqual({ kicker: "", body: micromark("# A Title\n\n*A standfirst.*\n\nBody text.") });
    expect(press.components[0].props.body).toBe("<h1>A Title</h1>\n<p><em>A standfirst.</em></p>\n<p>Body text.</p>");
  });

  it("sends the Article's words as the registered rich text body, never as Markdown, whichever page they come from", () => {
    const privacy = byPath(buildP1Pages(input()))["/privacy"].components[0];
    expect(privacy.props).toEqual({ body: "<h1>Privacy</h1>" });
    // The repo's own privacy page keeps its kicker, and its Markdown becomes the same HTML the block's resolveData would make.
    const real = readRepoContent(root).fixtures.privacy;
    const page = byPath(buildP1Pages(input({ fixtures: { ...input().fixtures, privacy: real } })))["/privacy"].components[0];
    const markdown = (real.content[0].props as { markdown: string; kicker: string }).markdown;
    expect(page.props).toEqual({ kicker: (real.content[0].props as { kicker: string }).kicker, body: micromark(markdown) });
    expect(page.props).not.toHaveProperty("markdown");
  });

  it("never sends a page id (P1 assigns them) and only uses blocks the site registers", () => {
    const registered = new Set([...read("puck.config.tsx").matchAll(/^\s{4}(\w+Block):/gm)].map((m) => m[1]));
    expect(registered.size).toBeGreaterThan(10);
    for (const page of buildP1Pages(input())) {
      for (const c of page.components) {
        expect(c.props, `${page.path} ${c.type}`).not.toHaveProperty("id");
        expect(registered.has(c.type), `${c.type} is not registered in puck.config.tsx`).toBe(true);
      }
    }
  });
});

/** What P1's create_page validates against: the fields each block registers (what `pnpm sync:registry` writes), and `id`. */
const registered = new Map(extractDescriptors(config).map((d) => [d.name, d.fields as Field[]]));
type Field = { name: string; arrayFields?: Field[]; objectFields?: Field[] };

/** Every prop the builder sends that the block does not register, as "path: Type.prop", descending into array and object fields. */
function unregistered(where: string, type: string, props: Record<string, unknown>, fields: Field[]): string[] {
  const known = new Map(fields.map((f) => [f.name, f]));
  return Object.entries(props).flatMap(([key, value]) => {
    const field = known.get(key);
    if (!field) return key === "id" ? [] : [`${where}: ${type}.${key}`];
    const inner = field.arrayFields ?? field.objectFields;
    if (!inner || value === null || typeof value !== "object") return [];
    const rows = Array.isArray(value) ? value : [value];
    return rows.flatMap((row, i) => unregistered(`${where}[${key}${Array.isArray(value) ? `.${i}` : ""}]`, type, row as Record<string, unknown>, inner));
  });
}

describe("what the builder sends is what the blocks register", () => {
  // P1's create_page refused an Article built with `markdown`: "Unknown prop "markdown" on "ArticleBlock". Allowed: id, body, kicker."
  const sets: [string, P1PageInput][] = [
    ["a band with every section on", input({ bio: "Two people, one van." })],
    ["this repo's own content", readRepoContent(root, "A biography.")],
    ["this repo's content with every section on", { ...readRepoContent(root, "A biography."), features: { tour: true, merch: true, lyrics: true, map: true, press: true, pressKit: true } }],
  ];

  it("can read the registered fields", () => {
    expect(registered.get("ArticleBlock")?.map((f) => f.name).sort()).toEqual(["body", "kicker"]);
    expect(registered.get("TourDatesBlock")?.find((f) => f.name === "items")?.arrayFields?.length).toBeGreaterThan(5);
  });

  it.each(sets)("sends no prop a block does not have: %s", (_name, set) => {
    const problems = buildP1Pages(set).flatMap((page) =>
      page.components.flatMap((c) => (registered.has(c.type) ? unregistered(page.path, c.type, c.props, registered.get(c.type) as Field[]) : [`${page.path}: ${c.type} is not registered`])),
    );
    expect(problems).toEqual([]);
  });

  it("covers every block type the builder makes", () => {
    const used = new Set(buildP1Pages(sets[0][1]).flatMap((p) => p.components.map((c) => c.type)));
    expect([...used].sort()).toEqual(["AlbumGridBlock", "AlbumHeaderBlock", "AlbumSectionBlock", "ArticleBlock", "HeroBlock", "ImageGalleryBlock", "ImageTextBlock", "LyricsIndexBlock", "MerchGridBlock", "PageHeadingBlock", "TourDatesBlock", "TourPreviewBlock", "TrackListBlock"]);
  });
});

describe("p1PagesProblem", () => {
  it("refuses a repo that is still the placeholder band, or has no P1 site recorded", () => {
    expect(p1PagesProblem({ setup: { initialized: false }, hosting: { p1SiteId: "abc12345" } })).toMatch(/still the placeholder band/);
    expect(p1PagesProblem({})).toMatch(/still the placeholder band/);
    expect(p1PagesProblem({ setup: { initialized: true }, hosting: {} })).toMatch(/hosting\.p1SiteId/);
    expect(p1PagesProblem({ setup: { initialized: true }, hosting: { p1SiteId: "abc12345" } })).toBeNull();
  });
});

describe("describeP1Pages", () => {
  it("lists where each page goes and what is on it, and what is still the person's to supply", () => {
    const text = describeP1Pages("site-1", buildP1Pages(input()));
    expect(text).toContain("P1 site site-1: 11 pages to create");
    expect(text).toMatch(/^ {2}albums\/embers\s+Embers {2}\[AlbumHeader, ImageGallery, TrackList\]$/m);
    expect(text).toMatch(/^ {2}\/ {24}Cinder & Vale {2}\[Hero, TourPreview, AlbumGrid\]$/m);
    expect(text).toContain("Still yours to supply:\n- /about: The About page carries only the band description");
    expect(describeP1Pages("site-1", buildP1Pages(input({ bio: "Text." })))).not.toContain("Still yours to supply");
  });
});

describe("checkPublicImage", () => {
  const dir = mkdtempSync(resolve(tmpdir(), "p1-image-"));
  mkdirSync(resolve(dir, "public/images"), { recursive: true });
  writeFileSync(resolve(dir, "public/images/poster.jpg"), "x");
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("accepts a file that is under public/, named by its public path", () => {
    expect(checkPublicImage(dir, "/images/poster.jpg")).toBe("/images/poster.jpg");
  });

  it("says what is wrong with a path that is not one, or a file that is not there", () => {
    for (const bad of ["images/poster.jpg", "https://example.com/poster.jpg", "//example.com/poster.jpg", "/../secret.jpg", "/images/../../secret.jpg"]) {
      expect(() => checkPublicImage(dir, bad), bad).toThrow(/public path such as \/images\/photo\.jpg/);
    }
    expect(() => checkPublicImage(dir, "/images/missing.jpg")).toThrow(/No file at public\/images\/missing\.jpg/);
    expect(() => checkPublicImage(dir, "/images")).toThrow(/No file at public\/images/);
  });

  it("is what readRepoContent runs the --image path through, and it passes the description along", () => {
    expect(readRepoContent(root, undefined, { src: "/og-default.jpg", alt: "The card." }).image).toEqual({ src: "/og-default.jpg", alt: "The card." });
    expect(readRepoContent(root).image).toBeUndefined();
    expect(() => readRepoContent(root, undefined, { src: "/images/no-such-image.jpg" })).toThrow(/No file at public\/images\/no-such-image\.jpg/);
  });
});

describe("readBioFile", () => {
  it("reads the file, and says which file it could not read", () => {
    expect(readBioFile(resolve(root, "content/press/article.md"))).toContain("Placeholder");
    expect(() => readBioFile("docs/no-such-bio.md")).toThrow(/Could not read the bio file docs\/no-such-bio\.md: ENOENT/);
  });
});

describe("withoutTour", () => {
  it("drops the tour list and the hero's Tour dates button, and nothing else", () => {
    const out = withoutTour([
      { type: "HeroBlock", props: { title: "T", actions: [{ href: "/tour" }, { href: "/listen" }] } },
      { type: "TourPreviewBlock", props: {} },
      { type: "AlbumGridBlock", props: {} },
    ]);
    expect(out.map((b) => b.type)).toEqual(["HeroBlock", "AlbumGridBlock"]);
    expect(out[0].props).toEqual({ title: "T", actions: [{ href: "/listen" }] });
  });
});

// The fixtures in content/p1-pages/ are the designed pages; the builder must reproduce them from the same data. They describe the
// placeholder band, so in a repo that has been set up for a real band there is nothing to compare against.
const isTemplate = JSON.parse(read("band.config.json")).setup?.initialized === false;
describe.skipIf(!isTemplate)("the designed fixtures in content/p1-pages (template state)", () => {
  const pages = byPath(buildP1Pages(readRepoContent(root, undefined)));
  const fixtures: [string, string][] = [
    ["/", "home"],
    ["/albums", "albums"],
    ["/albums/debut", "albums-debut"],
    ["/albums/first-ep", "albums-first-ep"],
    ["/albums/unreleased", "albums-unreleased"],
    ["/listen", "listen"],
    ["/lyrics", "lyrics"],
    ["/press", "press"],
    ["/privacy", "privacy"],
  ];

  it.each(fixtures)("reproduces %s from content/p1-pages/%s.json", (route, name) => {
    const fixture = JSON.parse(read(`content/p1-pages/${name}.json`)) as PageDoc;
    expect(pages[route], `no page built for ${route}`).toBeTruthy();
    // The fixtures hold an Article as Markdown; the page the builder makes carries what that renders to.
    expect(pages[route].components).toEqual(asRegistered(fixture.content));
    if (route !== "/") expect(pages[route].title).toBe(fixture.root.props.title);
  });
});
