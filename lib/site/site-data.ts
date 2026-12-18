import { getCatalog, trackVoice, type CatalogAlbum } from "./catalog";
import type { LyricSummary } from "./lyrics-index";
import { getLyrics, type Lyric } from "./lyrics";
import { getShows } from "./p1-content";
import type { Show } from "./tour";

/** A song as the lyrics index lists it: the voice is the track's, found by slug. */
export const toLyricSummary = ({ slug, title, album, track }: Lyric): LyricSummary => ({ slug, title, album, track, voice: trackVoice(slug) });

/** Everything the catalog-driven P1 blocks (track lists, album grid, tour preview, lyrics index) need. */
export type SiteData = { albums: CatalogAlbum[]; shows: Show[]; lyrics: LyricSummary[] };

export async function getSiteData(): Promise<SiteData> {
  const [albums, shows, lyrics] = await Promise.all([getCatalog(), getShows(), getLyrics()]);
  return { albums, shows, lyrics: lyrics.map(toLyricSummary) };
}
