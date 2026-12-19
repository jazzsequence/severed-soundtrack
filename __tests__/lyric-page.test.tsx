import { initializeStores, loadRemoteDatasourceContext, type RemoteDatasourceFetcherParams } from "@pantheon-systems/puck-css/server";
import { Render, type Data } from "@puckeditor/core";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({ loadPublishedPage: vi.fn(), loadRouteTemplateKeys: vi.fn() }));
vi.mock("@pantheon-systems/p1-next-sdk/server", () => sdk);
// REMOTE_DATASOURCE_FETCHERS pulls in the Content Publisher fetchers, which import this.
vi.mock("@pantheon-systems/cpub-react-sdk/server", () => ({
  PCCConvenienceFunctions: { getPaginatedArticles: vi.fn(), getArticleBySlugOrId: vi.fn() },
}));

import { songLyricsBlock } from "../components/puck/band/song-lyrics-block";
import { features } from "../lib/band/config";
import { LYRIC_FETCHERS } from "../lib/lyric-datasource";
import { REMOTE_DATASOURCE_FETCHERS } from "../lib/remote-datasource-fetchers";
import { trackVoice } from "../lib/site/catalog";
import { loadLyricPage } from "../lib/site/lyric-page";
import config from "../puck.config";

// The loader also lists editor-defined (HTTP) datasources; an empty, in-memory store stands in for P1's.
initializeStores({
  remoteDatasourceDefStore: { list: () => [], save: () => {} },
  editorMetaStore: { get: () => undefined, set: () => {}, delete: () => {} },
});

const song = { type: "SongLyricsBlock", props: { id: "song", ...songLyricsBlock.defaultProps } };
const template = { root: { props: { title: "{{ lyric.title }}" } }, content: [song], zones: {} } as unknown as Data;
const override = {
  root: { props: { title: "{{ lyric.title }}" } },
  content: [{ ...song, props: { ...song.props, notes: "<p>The night the lights went out.</p>" } }],
  zones: {},
} as unknown as Data;

const ok = (data: Data) => sdk.loadPublishedPage.mockResolvedValue({ status: "ok", data });
const fetcherParams = (slug: string): RemoteDatasourceFetcherParams => ({ searchParams: {}, urlParams: { slug }, savedPreviewParams: {}, fetchImpl: vi.fn() as unknown as typeof fetch });
const songData = async (slug: string) => (await LYRIC_FETCHERS[0].fetch(fetcherParams(slug))) as { title: string; sections: unknown[] };
const blockProps = (data: Data | null) => (data?.content as { props: Record<string, unknown> }[])[0].props;

const lyricsFeature = features.lyrics;
let network: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.stubEnv("CSS_API_KEY", "a-real-looking-key");
  vi.stubEnv("NEXT_PUBLIC_CSS_SITE_ID", "11111111-2222-4333-8444-555555555555");
  sdk.loadPublishedPage.mockReset();
  sdk.loadRouteTemplateKeys.mockReset().mockResolvedValue(["/lyrics/:slug"]);
  network = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("no network in this test"));
});

afterEach(() => {
  features.lyrics = lyricsFeature;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("a song that has a /lyrics/:slug route template", () => {
  beforeEach(() => ok(template));

  it("asks P1 for the page at the song's own address", async () => {
    await loadLyricPage("green-carpet");
    expect(sdk.loadPublishedPage).toHaveBeenCalledExactlyOnceWith("/lyrics/green-carpet");
  });

  it("returns the song from the repo and the template with its bindings filled in from that song", async () => {
    const page = await loadLyricPage("green-carpet");
    expect(page?.lyric.slug).toBe("green-carpet");
    const props = blockProps(page!.doc);
    expect(props).toMatchObject({ title: "Green Carpet", voice: trackVoice("green-carpet"), album: "Severed", notes: "" });
    expect(props.sections).toEqual((await songData("green-carpet")).sections);
    expect((page!.doc!.root as { props: { title: string } }).props.title).toBe("Green Carpet");
  });

  it("gives a different song its own words from the same template", async () => {
    expect(blockProps((await loadLyricPage("orientation"))!.doc).title).toBe("Orientation");
  });

  it("does not change the document P1 returned", async () => {
    await loadLyricPage("green-carpet");
    expect(blockProps(template).title).toBe("{{ lyric.title }}");
  });

  it("makes no request of its own: the song comes from the repo", async () => {
    await loadLyricPage("green-carpet");
    expect(network).not.toHaveBeenCalled();
  });

  it("renders as the song's page, with the voice above the title and the lyrics under it", async () => {
    const out = renderToStaticMarkup(<Render config={config} data={(await loadLyricPage("green-carpet"))!.doc!} />);
    expect(out).toContain("Green Carpet</h1>");
    expect(out).toContain(trackVoice("green-carpet")!);
    expect(out).toContain("He flies into the monitor");
    expect(out).not.toContain("{{");
    expect(out).not.toContain("border-accent"); // no notes written, no notes slot
  });
});

describe("a page written for one song (an override)", () => {
  it("keeps the notes typed on it and fills the rest in from that song, with a route template present", async () => {
    ok(override);
    const page = await loadLyricPage("orientation");
    expect(blockProps(page!.doc)).toMatchObject({ title: "Orientation", notes: "<p>The night the lights went out.</p>" });
    expect(blockProps(page!.doc).sections).toEqual((await songData("orientation")).sections);
  });

  it("does the same when there is no route template at all, so no `:slug` is there to match", async () => {
    sdk.loadRouteTemplateKeys.mockResolvedValue([]);
    ok(override);
    const page = await loadLyricPage("orientation");
    expect(blockProps(page!.doc)).toMatchObject({ title: "Orientation", notes: "<p>The night the lights went out.</p>" });
    expect(blockProps(page!.doc).sections).toEqual((await songData("orientation")).sections);
  });

  it("is why the route passes the song as a query param: with no template the SDK's loader has nothing to name it by", async () => {
    const context = (searchParams?: Record<string, string>) =>
      loadRemoteDatasourceContext({
        pagePath: "/lyrics/orientation",
        routeTemplateKeys: [],
        searchParams,
        builtinFetchers: REMOTE_DATASOURCE_FETCHERS,
        referencedDatasourceIds: new Set(["lyric"]),
        fetchImpl: vi.fn() as unknown as typeof fetch,
      });
    expect((await context()).lyric).toEqual({});
    expect(((await context({ slug: "orientation" })).lyric as { title: string }).title).toBe("Orientation");
  });

  it("shows the notes between the title and the lyrics", async () => {
    ok(override);
    const out = renderToStaticMarkup(<Render config={config} data={(await loadLyricPage("orientation"))!.doc!} />);
    expect(out).toContain("The night the lights went out.");
    expect(out.indexOf("Orientation</h1>")).toBeLessThan(out.indexOf("The night the lights went out."));
    expect(out.indexOf("The night the lights went out.")).toBeLessThan(out.indexOf("<section"));
  });
});

describe("a song with no page in P1", () => {
  it("is the repo copy: the song and no document", async () => {
    sdk.loadPublishedPage.mockResolvedValue({ status: "missing" });
    const page = await loadLyricPage("green-carpet");
    expect(page?.lyric.title).toBe("Green Carpet");
    expect(page?.doc).toBeNull();
    // Nothing to fill in, so nothing asked of the SDK's loader.
    expect(sdk.loadRouteTemplateKeys).not.toHaveBeenCalled();
  });

  it("is the repo copy when P1 cannot be reached", async () => {
    sdk.loadPublishedPage.mockResolvedValue({ status: "unavailable" });
    expect((await loadLyricPage("green-carpet"))?.doc).toBeNull();
  });

  it("is the repo copy for the starter's welcome page, which is not content", async () => {
    ok({ root: { props: {} }, content: [{ type: "P1WelcomeBlock", props: { id: "w" } }], zones: {} } as unknown as Data);
    expect((await loadLyricPage("green-carpet"))?.doc).toBeNull();
  });

  it("is the repo copy, with a warning, when the page was found but could not be filled in", async () => {
    ok(template);
    sdk.loadRouteTemplateKeys.mockRejectedValue(new Error("route templates unavailable"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const page = await loadLyricPage("green-carpet");
    expect(page?.lyric.title).toBe("Green Carpet");
    expect(page?.doc).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("/lyrics/green-carpet"), "route templates unavailable");
  });
});

describe("a song the repo does not have", () => {
  it.each(["no-such-song", "../package", "Green-Carpet", "a/b", ""])("is a 404 for %j, and P1 is not asked, since a route template would match any slug", async (slug) => {
    ok(template);
    expect(await loadLyricPage(slug)).toBeNull();
    expect(sdk.loadPublishedPage).not.toHaveBeenCalled();
    expect(sdk.loadRouteTemplateKeys).not.toHaveBeenCalled();
  });

  it("is a 404 for every song while the lyrics section is off, as the rest of its routes are", async () => {
    features.lyrics = false;
    ok(template);
    expect(await loadLyricPage("green-carpet")).toBeNull();
    expect(sdk.loadPublishedPage).not.toHaveBeenCalled();
  });
});

describe("placeholder credentials (CI, the e2e run, local checks)", () => {
  it.each([
    ["a key that says it is a placeholder", { CSS_API_KEY: "ci-placeholder", NEXT_PUBLIC_CSS_SITE_ID: "11111111-2222-4333-8444-555555555555" }],
    ["an all-zeros site id", { CSS_API_KEY: "a-real-looking-key", NEXT_PUBLIC_CSS_SITE_ID: "00000000-0000-0000-0000-000000000000" }],
    ["no site id", { CSS_API_KEY: "a-real-looking-key", NEXT_PUBLIC_CSS_SITE_ID: "" }],
  ])("render the repo copy and send nothing anywhere: %s", async (_name, env) => {
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    ok(template);
    const page = await loadLyricPage("green-carpet");
    expect(page?.lyric.title).toBe("Green Carpet");
    expect(page?.doc).toBeNull();
    expect(sdk.loadPublishedPage).not.toHaveBeenCalled();
    expect(sdk.loadRouteTemplateKeys).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  });
});
