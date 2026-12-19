import { afterEach, describe, expect, it, vi } from "vitest";

// Wraps the real reader so a test can hand the fetcher a lyric file the repo does not have (one with no album, say).
vi.mock("../lib/site/lyrics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/site/lyrics")>();
  return { ...actual, getLyric: vi.fn(actual.getLyric) };
});

vi.mock("@pantheon-systems/cpub-react-sdk/server", () => ({
  PCCConvenienceFunctions: { getPaginatedArticles: vi.fn(), getArticleBySlugOrId: vi.fn() },
}));

import {
  extractReferencedDatasourceIds,
  getPage,
  initializeStores,
  loadRemoteDatasourceContext,
  resolveDataTemplates,
  type RemoteDatasourceFetcherParams,
} from "@pantheon-systems/puck-css/server";
import { features } from "../lib/band/config";
import { LYRIC_FETCHERS } from "../lib/lyric-datasource";
import { REMOTE_DATASOURCE_FETCHERS } from "../lib/remote-datasource-fetchers";
import { REMOTE_DATASOURCE_REGISTRY } from "../lib/remote-datasources";
import { albums } from "../lib/site/catalog";
import { getLyric, lyricText, parseLyric, type Lyric } from "../lib/site/lyrics";

const fetcher = LYRIC_FETCHERS[0];

const makeParams = (overrides: Partial<RemoteDatasourceFetcherParams> = {}): RemoteDatasourceFetcherParams => ({
  searchParams: {},
  urlParams: {},
  savedPreviewParams: {},
  fetchImpl: vi.fn() as unknown as typeof fetch,
  ...overrides,
});

/** What the fetcher makes of parsed sections: the same, but a line with no gloss holds `null`, which survives JSON. */
const asData = (sections: Lyric["sections"]) =>
  sections.map((s) => ({ ...s, ...(s.notes ? { notes: s.notes.map((n) => n ?? null) } : {}) }));

const bySlug = (slug: string) => fetcher.fetch(makeParams({ urlParams: { slug } }));
const listed = (slug: string) => albums.flatMap((a) => a.tracks.map((t) => ({ album: a, track: t }))).find((x) => x.track.slug === slug)!;

const lyricsFeature = features.lyrics;
afterEach(() => {
  features.lyrics = lyricsFeature;
});

describe("the lyric datasource is wired in", () => {
  it("has a fetcher and a registry entry under the same id", () => {
    expect(REMOTE_DATASOURCE_FETCHERS.filter((f) => f.id === "lyric")).toHaveLength(1);
    expect(REMOTE_DATASOURCE_REGISTRY.filter((d) => d.id === "lyric")).toHaveLength(1);
  });

  it("documents every field a song returns, so the editor's autocomplete cannot drift from the fetcher", async () => {
    const documented = new Set(REMOTE_DATASOURCE_REGISTRY.find((d) => d.id === "lyric")!.fields.map((f) => f.path));
    for (const slug of ["green-carpet", "mou-ii-kai"]) {
      const data = (await bySlug(slug)) as { sections: Record<string, unknown>[] };
      for (const key of Object.keys(data)) expect(documented, key).toContain(key);
      for (const section of data.sections) for (const key of Object.keys(section)) expect(documented, `sections[].${key}`).toContain(`sections[].${key}`);
    }
  });

  it("says where the song comes from: the saved preview song, then the address", () => {
    const resolution = REMOTE_DATASOURCE_REGISTRY.find((d) => d.id === "lyric")!.resolution;
    expect(resolution).toContain("saved preview song");
    expect(resolution).toContain("?slug=");
  });
});

describe("lyric fetcher", () => {
  it("returns a song's fields, taking the voice and album title from the track list", async () => {
    const { album, track } = listed("green-carpet");
    const lyric = (await getLyric("green-carpet"))!;
    const data = (await bySlug("green-carpet")) as Record<string, unknown>;
    expect(data).toMatchObject({
      slug: "green-carpet",
      title: "Green Carpet",
      album: album.slug,
      albumTitle: album.title,
      track: track.number,
      voice: track.voice,
    });
    expect(track.voice).toBeTruthy();
    expect(data.sections).toEqual(asData(lyric.sections));
    expect(data.text).toMatch(/^Verse 1\nHe flies into the monitor\n/);
  });

  it("separates sections in the plain text with a blank line and leaves glosses out of it", async () => {
    const data = (await bySlug("mou-ii-kai")) as { text: string };
    expect(data.text).toMatch(/\n\nChorus\n/);
    expect(data.text).toContain("(まあだだよ)");
    expect(data.text).not.toContain("maa da da yo");
    expect(data.text).not.toContain("{");
  });

  it("carries a glossed song's notes beside the lines they belong to", async () => {
    const data = (await bySlug("mou-ii-kai")) as { sections: { lines: string[]; notes?: ({ romaji: string; english: string } | null)[] }[] };
    const glossed = data.sections.find((s) => s.notes);
    expect(glossed).toBeDefined();
    const at = glossed!.lines.indexOf("(まあだだよ)");
    expect(at).toBeGreaterThan(0);
    expect(glossed!.notes![at]).toEqual({ romaji: "maa da da yo", english: "not yet!" });
    expect(glossed!.notes).toHaveLength(glossed!.lines.length);
    expect(glossed!.notes![0]).toBeNull();
    // A section with no gloss has no `notes` key at all.
    expect(data.sections.some((s) => !s.notes)).toBe(true);
  });

  it("returns the same object after a JSON round trip, which is what the editor receives", async () => {
    for (const slug of ["green-carpet", "mou-ii-kai"]) {
      const data = await bySlug(slug);
      expect(JSON.parse(JSON.stringify(data))).toEqual(data);
    }
  });

  it("leaves a key out when it has no value", async () => {
    const data = await bySlug("green-carpet");
    for (const value of Object.values(data)) expect(value).not.toBeUndefined();
  });

  it.each(["../x", "../../package", "UPPER", "Green-Carpet", "a/b", "green carpet", "", "no-such-song"])("returns {} for the slug %j", async (slug) => {
    expect(await bySlug(slug)).toEqual({});
  });

  it("returns {} when no slug is given at all", async () => {
    expect(await fetcher.fetch(makeParams())).toEqual({});
  });

  it("returns {} rather than throwing on params it cannot read", async () => {
    await expect(fetcher.fetch({} as unknown as RemoteDatasourceFetcherParams)).resolves.toEqual({});
  });

  it("makes no request", async () => {
    const fetchImpl = vi.fn() as unknown as typeof fetch;
    await fetcher.fetch(makeParams({ urlParams: { slug: "green-carpet" }, fetchImpl }));
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("offers nothing while the lyrics section is off, as its routes 404", async () => {
    features.lyrics = false;
    expect(await bySlug("green-carpet")).toEqual({});
  });
});

describe("lyric fetcher when the Markdown and the track list disagree or are incomplete", () => {
  const withFile = async (slug: string, raw: string) => {
    vi.mocked(getLyric).mockResolvedValueOnce(parseLyric(slug, raw));
    return (await bySlug(slug)) as Record<string, unknown>;
  };

  it("takes album and track from the track list when the file names neither", async () => {
    const { album, track } = listed("green-carpet");
    const data = await withFile("green-carpet", '---\ntitle: "Green Carpet"\n---\n### Verse 1\na\n');
    expect(data).toMatchObject({ album: album.slug, albumTitle: album.title, track: track.number, voice: track.voice });
  });

  it("does the same for a blank album and a track that is not a number", async () => {
    const { album, track } = listed("green-carpet");
    const data = await withFile("green-carpet", '---\ntitle: "Green Carpet"\nalbum: \ntrack: abc\n---\n### Verse 1\na\n');
    expect(data).toMatchObject({ album: album.slug, track: track.number });
    expect(Number.isFinite(data.track)).toBe(true);
  });

  it("keeps what the file says, and omits what only the track list knows, for a song the track list lacks", async () => {
    const data = await withFile("not-in-the-track-list", '---\ntitle: "Loose"\nalbum: severed\ntrack: 7\n---\n### Verse 1\na\n');
    expect(data).toMatchObject({ slug: "not-in-the-track-list", title: "Loose", album: "severed", track: 7, text: "Verse 1\na" });
    expect(Object.keys(data)).not.toContain("albumTitle");
    expect(Object.keys(data)).not.toContain("voice");
  });

  it("has no album or track at all when neither the file nor the track list gives one", async () => {
    const data = await withFile("not-in-the-track-list", '---\ntitle: "Loose"\n---\n### Verse 1\na\n');
    for (const key of ["album", "albumTitle", "track", "voice"]) expect(Object.keys(data)).not.toContain(key);
  });
});

describe("lyricText", () => {
  it("puts each label on its own line, a blank line between sections, and leaves glosses out", () => {
    const lyric = parseLyric("x", "### Verse 1\nline one\n(いたい) {itai | it hurts}\n\n### Chorus\nhey\n");
    expect(lyricText(lyric)).toBe("Verse 1\nline one\n(いたい)\n\nChorus\nhey");
  });

  it("is what the fetcher returns as `text`", async () => {
    expect(((await bySlug("green-carpet")) as { text: string }).text).toBe(lyricText((await getLyric("green-carpet"))!));
  });
});

describe("lyric fetcher slug precedence", () => {
  const title = async (params: Partial<RemoteDatasourceFetcherParams>) => ((await fetcher.fetch(makeParams(params))) as { title?: string }).title;

  it("takes the route param over the saved preview param and the query", async () => {
    expect(await title({ urlParams: { slug: "green-carpet" }, savedPreviewParams: { slug: "orientation" }, searchParams: { slug: "dip" } })).toBe("Green Carpet");
  });

  it("takes the saved preview param over the query when the route has none", async () => {
    expect(await title({ savedPreviewParams: { slug: "orientation" }, searchParams: { slug: "green-carpet" } })).toBe("Orientation");
  });

  it("falls back to the query, first value when repeated", async () => {
    expect(await title({ searchParams: { slug: "green-carpet" } })).toBe("Green Carpet");
    expect(await title({ searchParams: { slug: ["orientation", "green-carpet"] } })).toBe("Orientation");
  });

  it("skips a source that is empty", async () => {
    expect(await title({ urlParams: { slug: "" }, savedPreviewParams: { slug: "  " }, searchParams: { slug: "green-carpet" } })).toBe("Green Carpet");
  });

  it("does not move on to another source when the one that is set names no song", async () => {
    expect(await fetcher.fetch(makeParams({ urlParams: { slug: "../x" }, savedPreviewParams: { slug: "orientation" } }))).toEqual({});
    expect(await fetcher.fetch(makeParams({ urlParams: { slug: "no-such-song" }, searchParams: { slug: "orientation" } }))).toEqual({});
  });
});

describe("a song's page, through the SDK's own loader", () => {
  // The loader also lists editor-defined (HTTP) datasources; an empty, in-memory store stands in for P1's.
  initializeStores({
    remoteDatasourceDefStore: { list: () => [], save: () => {} },
    editorMetaStore: { get: () => undefined, set: () => {}, delete: () => {} },
  });

  const page = {
    root: { props: { title: "{{ lyric.title }}" } },
    content: [
      { type: "Heading", props: { id: "h", text: "{{ lyric.title }}", kicker: "{{ lyric.voice }}" } },
      { type: "Rows", props: { id: "r", rows: "{{ lyric.sections }}" } },
    ],
    zones: {},
  };

  // No route template keys: a song's page is at a concrete path, so nothing in the path names the song.
  const load = (opts: { pagePath?: string; searchParams?: Record<string, string>; savedPreviewParams?: Record<string, string> }) =>
    loadRemoteDatasourceContext({
      pagePath: "/lyrics/green-carpet",
      builtinFetchers: LYRIC_FETCHERS,
      referencedDatasourceIds: extractReferencedDatasourceIds(page),
      ...opts,
    });
  type Resolved = { root: { props: { title: string } }; content: { props: Record<string, unknown> }[] };

  it("fills the page from the song the query names, which is what the public route passes", async () => {
    const context = await load({ searchParams: { slug: "green-carpet" } });
    expect(context.urlParams).toEqual({});
    const resolved = (await resolveDataTemplates(page, context)) as unknown as Resolved;
    expect(resolved.root.props.title).toBe("Green Carpet");
    expect(resolved.content[0].props).toMatchObject({ text: "Green Carpet", kicker: listed("green-carpet").track.voice });
    expect(resolved.content[1].props.rows).toEqual(asData((await getLyric("green-carpet"))!.sections));
  });

  it("names no song from the page's path alone, since nothing there is a route parameter", async () => {
    const resolved = (await resolveDataTemplates(page, await load({}))) as unknown as Resolved;
    expect(resolved.root.props.title).toBe("");
  });

  it("leaves a song the repo does not have empty", async () => {
    const resolved = (await resolveDataTemplates(page, await load({ searchParams: { slug: "no-such-song" } }))) as unknown as Resolved;
    expect(resolved.root.props.title).toBe("");
  });

  // The editor sends the editor's address bar query as the page query, and a `?slug=` stays in it when you switch pages.
  // The page's saved preview song (root.props._editorMeta.previewParams.slug) is what keeps every song page on its own song.
  it("keeps a page on its saved preview song when the editor's address bar still carries another song's ?slug=", async () => {
    const context = await load({ pagePath: "/lyrics/orientation", savedPreviewParams: { slug: "orientation" }, searchParams: { slug: "green-carpet" } });
    expect(((await resolveDataTemplates(page, context)) as unknown as Resolved).root.props.title).toBe("Orientation");
  });

  it("shows the song the address bar names when the page has no saved preview song, whatever the page's path says", async () => {
    const context = await load({ pagePath: "/lyrics/orientation", searchParams: { slug: "green-carpet" } });
    expect(((await resolveDataTemplates(page, context)) as unknown as Resolved).root.props.title).toBe("Green Carpet");
  });

  it("is not called for a page that does not bind it", async () => {
    const spy = vi.fn(async () => ({}));
    const context = await loadRemoteDatasourceContext({
      pagePath: "/lyrics/green-carpet",
      builtinFetchers: [{ id: "lyric", fetch: spy }],
      referencedDatasourceIds: extractReferencedDatasourceIds({ content: [{ props: { text: "no bindings" } }] }),
    });
    expect(spy).not.toHaveBeenCalled();
    expect(context).toEqual({ urlParams: {} });
  });
});

describe("what the SDK's getPage serves for a song's page", () => {
  const bound = { root: { props: { title: "{{ lyric.title }}" } }, content: [{ type: "Heading", props: { id: "h", text: "{{ lyric.title }}" } }], zones: {} };
  const stored: Record<string, unknown> = {
    "/lyrics": { root: { props: { title: "Lyrics" } }, content: [], zones: {} },
    "/lyrics/dip": bound,
  };
  initializeStores({
    pageStore: {
      get: async (path: string) => stored[path],
      set: async () => {},
      delete: async () => {},
      has: async (path: string) => path in stored,
      keys: async () => Object.keys(stored),
    },
  });

  it("serves the page at the song's own path, bindings still unresolved", async () => {
    // This is all getP1Page/loadPublishedPage do: they find the page, they do not run the fetcher.
    // Filling it in is the render step inside createPublishedPage, which the lyric route does not use.
    expect(await getPage("/lyrics/dip")).toEqual(bound);
  });

  it("serves nothing for a song with no page of its own, so the route shows its code version", async () => {
    expect(await getPage("/lyrics/green-carpet")).toBeNull();
  });
});
