import { readFileSync } from "node:fs";

import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ page: null as unknown, p1: [] as { data: unknown; path: string }[] }));

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
vi.mock("../lib/site/lyric-page", () => ({ loadLyricPage: async () => state.page }));
// The real P1Page loads site data and renders the Puck page; what matters here is what the route hands it.
vi.mock("../components/site/p1-page", async () => {
  const { createElement } = await import("react");
  return {
    P1Page: (props: { data: unknown; path: string }) => {
      state.p1.push(props);
      return createElement("div", { "data-p1-page": props.path });
    },
  };
});

import LyricPage, { generateMetadata, generateStaticParams, revalidate } from "../app/(site)/lyrics/[slug]/page";
import { features } from "../lib/band/config";
import { trackVoice } from "../lib/site/catalog";
import { getLyric, lyricText } from "../lib/site/lyrics";

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });
const render = async (slug = "green-carpet") => renderToStaticMarkup(await LyricPage(params(slug)));
const jsonLd = (out: string) => [...out.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1].replace(/\\u003c/g, "<")));

beforeEach(async () => {
  state.p1 = [];
  state.page = { lyric: (await getLyric("green-carpet"))!, doc: null };
});

describe("the /lyrics/<slug> route", () => {
  it("is a 404 when the loader has no song", async () => {
    state.page = null;
    await expect(LyricPage(params("no-such-song"))).rejects.toThrow("NEXT_NOT_FOUND");
  });

  describe("with no P1 page, the code version", () => {
    it("shows the song as before: breadcrumbs, the voice and title, the lyrics, a link back", async () => {
      const out = await render();
      expect(out).toContain('aria-label="Breadcrumb"');
      expect(out).toMatch(new RegExp(`font-kicker[^>]*>${trackVoice("green-carpet")}</p><h1`));
      expect(out).toContain("Green Carpet</h1>");
      expect(out).toContain("He flies into the monitor");
      expect(out).toMatch(/<a [^>]*href="\/lyrics"[^>]*>All lyrics<\/a>/);
      expect(out.match(/<h1/g)).toHaveLength(1);
      expect(out).not.toContain("data-p1-page");
      expect(state.p1).toHaveLength(0);
    });

    it("has no notes slot: the code version carries no notes", async () => {
      expect(await render()).not.toContain("border-accent");
    });
  });

  describe("with a P1 page", () => {
    const doc = { root: { props: { title: "Green Carpet" } }, content: [], zones: {} };
    beforeEach(async () => {
      state.page = { lyric: (await getLyric("green-carpet"))!, doc };
    });

    it("hands the resolved page to P1Page at the song's address and adds no second heading or back link of its own", async () => {
      const out = await render();
      expect(state.p1).toEqual([{ data: doc, path: "/lyrics/green-carpet" }]);
      expect(out).toContain('data-p1-page="/lyrics/green-carpet"');
      expect(out).not.toContain("<h1");
      expect(out).not.toContain("All lyrics");
    });

    it("still puts the breadcrumbs above it", async () => {
      const out = await render();
      expect(out).toContain('aria-label="Breadcrumb"');
      expect(out.indexOf('aria-label="Breadcrumb"')).toBeLessThan(out.indexOf("data-p1-page"));
    });
  });

  it("describes the song to search engines from the repo, with the same text on either path", async () => {
    const lyric = (await getLyric("green-carpet"))!;
    const code = jsonLd(await render());
    state.page = { lyric, doc: { root: { props: {} }, content: [], zones: {} } };
    const p1 = jsonLd(await render());
    const composition = (items: Record<string, unknown>[]) => items.find((d) => d["@type"] === "MusicComposition");
    expect(composition(code)).toMatchObject({ name: "Green Carpet", url: expect.stringMatching(/\/lyrics\/green-carpet$/), lyrics: { text: lyricText(lyric) } });
    expect(composition(p1)).toEqual(composition(code));
    expect(code.some((d) => d["@type"] === "BreadcrumbList")).toBe(true);
    expect(p1.some((d) => d["@type"] === "BreadcrumbList")).toBe(true);
  });

  it("takes its title and description from the repo, whatever P1 holds, so they do not depend on P1 being up", async () => {
    const meta = await generateMetadata(params("green-carpet"));
    expect(String(meta.title)).toContain("Green Carpet lyrics");
    expect(meta.alternates?.canonical).toBe("/lyrics/green-carpet");
    expect(await generateMetadata(params("no-such-song"))).toEqual({});
    expect(readFileSync(new URL("../app/(site)/lyrics/[slug]/page.tsx", import.meta.url), "utf-8")).not.toMatch(/getP1Page|p1PageMetadata|p1-metadata|p1-content/);
  });

  it("builds a page for every song in the repo, and none while the lyrics section is off", async () => {
    expect((await generateStaticParams()).map((p) => p.slug)).toContain("green-carpet");
    const on = features.lyrics;
    features.lyrics = false;
    try {
      expect(await generateStaticParams()).toEqual([]);
    } finally {
      features.lyrics = on;
    }
  });

  it("is refreshed every five minutes, so a page published in P1 shows without a deploy", () => {
    expect(revalidate).toBe(300);
  });
});
