import type { LyricsListGroup, LyricsListItem } from "../../design-system/components/LyricsList";

/** What the lyrics index needs to know about a song: small enough to hand to the P1 editor's canvas. */
export type LyricSummary = { slug: string; title: string; album?: string; track?: number; voice?: string };

const toItem = (l: LyricSummary): LyricsListItem => ({ href: `/lyrics/${l.slug}`, title: l.title, number: l.track, voice: l.voice });

/**
 * The lyrics index's groups: each release's songs in track order, then any song that belongs to none under "More songs".
 * The page's code version and the P1 Lyrics index block both call this, so the two cannot list songs differently.
 * Pure on purpose (no catalog or file reads): the block runs in the browser in the editor.
 */
export function lyricsGroups(lyrics: LyricSummary[], albums: { slug: string; title: string }[]): LyricsListGroup[] {
  const sorted = [...lyrics].sort((a, b) => a.title.localeCompare(b.title));
  return [
    ...albums.map((a) => ({
      key: a.slug,
      title: a.title,
      items: sorted.filter((l) => l.album === a.slug).sort((x, y) => (x.track ?? 0) - (y.track ?? 0)).map(toItem),
    })),
    { key: "other", title: "More songs", items: sorted.filter((l) => !albums.some((a) => a.slug === l.album)).map(toItem) },
  ].filter((g) => g.items.length);
}
