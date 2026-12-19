import type {
  RemoteDatasourceFetcher,
  RemoteDatasourceFetcherParams,
} from "@pantheon-systems/puck-css/server";
import { features } from "./band/config";
import { getFirstValue, savedValue } from "./fetcher-helpers";
import { albums, trackVoice } from "./site/catalog";
import { getLyric, lyricText, type Lyric } from "./site/lyrics";

/**
 * The slug of the song being asked for. The first source that names one wins, even if it is malformed: a bad
 * address must not quietly show some other song because an editor preview param happens to be set.
 * Whether it is usable is decided by `getLyric`, which only accepts [a-z0-9-] and a file that exists.
 */
function resolveLyricSlug({ urlParams, savedPreviewParams, searchParams }: RemoteDatasourceFetcherParams): string | undefined {
  return [urlParams.slug, savedValue(savedPreviewParams, "slug"), getFirstValue(searchParams, "slug")].find(
    (v): v is string => typeof v === "string" && v !== "",
  );
}

/** The album a song is listed on and its entry there, which is where the voice lives. Prefers the album the Markdown names. */
function findTrack(lyric: Lyric) {
  for (const album of [...albums.filter((a) => a.slug === lyric.album), ...albums]) {
    const track = album.tracks.find((t) => t.slug === lyric.slug);
    if (track) return { album, track };
  }
  return undefined;
}

async function fetchLyric(params: RemoteDatasourceFetcherParams): Promise<Record<string, unknown>> {
  try {
    // Off means the section does not exist: /lyrics/<slug> is a 404 then, so the data is not offered either.
    if (!features.lyrics) return {};
    const slug = resolveLyricSlug(params);
    const lyric = slug ? await getLyric(slug) : undefined;
    if (!lyric) return {};
    const listed = findTrack(lyric);
    const voice = trackVoice(lyric.slug);
    // `||`, not `??`: a blank `album:` in the Markdown parses to "", which is as good as absent.
    const album = lyric.album || listed?.album.slug;
    // The Markdown's number wins; a non-numeric `track:` there parses to NaN, which is not a number to bind.
    const track = [lyric.track, listed?.track.number].find((n): n is number => Number.isFinite(n));
    // Keys with no value are left out rather than set to undefined, so the server render and the editor's
    // JSON round trip see the same object. A gloss-less line has `null` in `notes`, for the same reason.
    return {
      slug: lyric.slug,
      title: lyric.title,
      ...(album ? { album } : {}),
      ...(listed ? { albumTitle: listed.album.title } : {}),
      ...(track !== undefined ? { track } : {}),
      ...(voice ? { voice } : {}),
      sections: lyric.sections.map((s) => ({
        label: s.label,
        lines: [...s.lines],
        ...(s.notes ? { notes: s.notes.map((n) => (n ? { ...n } : null)) } : {}),
      })),
      text: lyricText(lyric),
    };
  } catch {
    return {};
  }
}

/** Song lyrics for a song's page at `/lyrics/<slug>`. Reads the repo, never the network. */
export const LYRIC_FETCHERS: RemoteDatasourceFetcher[] = [{ id: "lyric", fetch: fetchLyric }];
