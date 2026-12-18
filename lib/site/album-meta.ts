/**
 * The line under an album's title: its year (released albums only) and how many songs it has.
 * The count is the length of the tracklist at render time, so it follows data/albums.json and can never go stale;
 * the rule is against typing a number into copy, not against computing one. The album page and the Album header
 * block both call this, so the two cannot word it differently.
 */
export function albumMetaLine(album: { year?: number; tracks: readonly unknown[] }): string {
  const n = album.tracks.length;
  const songs = n > 0 ? `${n} ${n === 1 ? "song" : "songs"}` : "No recordings yet";
  return `${album.year !== undefined ? `${album.year} · ` : ""}${songs}`;
}
