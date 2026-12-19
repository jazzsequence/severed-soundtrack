import { loadRouteTemplateKeys } from "@pantheon-systems/p1-next-sdk/server";
import { extractReferencedDatasourceIds, loadRemoteDatasourceContext, resolveDataTemplates } from "@pantheon-systems/puck-css/server";
import type { Data } from "@puckeditor/core";

import { features } from "../band/config";
import { REMOTE_DATASOURCE_FETCHERS } from "../remote-datasource-fetchers";
import { getLyric, type Lyric } from "./lyrics";
import { getP1Page } from "./p1-content";

/** What the `/lyrics/<slug>` route renders: the song from the repo, and the P1 page for it (bindings filled in) when there is one. */
export type LyricPage = { lyric: Lyric; doc: Data | null };

/**
 * The published P1 page for `/lyrics/<slug>` with its `{{ lyric.* }}` bindings resolved.
 *
 * `getP1Page` finds the page (an override at the exact path wins over the `/lyrics/:slug` route template) but cannot fill it in: the
 * SDK does that inside `createPublishedPage`, which this route does not use because it has to check the song against the repo first.
 * So the same three steps run here, with the repo's fetchers only (no P1 queries: nothing on a lyric page needs them).
 * Null means no page, or one that could not be loaded or filled in, and the route shows its code version instead; a song's words are
 * never lost to a P1 problem.
 */
async function resolvedP1Page(slug: string): Promise<Data | null> {
  const path = `/lyrics/${slug}`;
  const doc = await getP1Page(path);
  if (!doc) return null;
  try {
    const context = await loadRemoteDatasourceContext({
      fetchImpl: fetch,
      pagePath: path,
      routeTemplateKeys: await loadRouteTemplateKeys(),
      // An override page at /lyrics/<slug> is not the template, so the template's `:slug` is not always there to be matched (with no
      // template at all it never is); the fetcher reads `slug` from the query next. The route knows the song, so it says so.
      searchParams: { slug },
      builtinFetchers: REMOTE_DATASOURCE_FETCHERS,
      referencedDatasourceIds: extractReferencedDatasourceIds(doc),
    });
    return await resolveDataTemplates(doc, context);
  } catch (error) {
    console.warn(`[lyrics] could not fill in the P1 page for ${path}, showing the repo copy:`, error instanceof Error ? error.message : String(error));
    return null;
  }
}

/**
 * Null is a 404: the lyrics section is off, or the repo has no such song. The repo is asked first because a route template matches
 * any slug, so P1 cannot be what decides whether a song exists, and an unknown address costs no P1 request.
 */
export async function loadLyricPage(slug: string): Promise<LyricPage | null> {
  if (!features.lyrics) return null;
  const lyric = await getLyric(slug);
  if (!lyric) return null;
  return { lyric, doc: await resolvedP1Page(lyric.slug) };
}
