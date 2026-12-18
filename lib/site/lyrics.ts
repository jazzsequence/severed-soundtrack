import { promises as fs } from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "content", "lyrics");

/** A gloss for a line in another language: how it is read, and what it means. */
export type LineNote = { romaji: string; english: string };
/** `notes[i]` belongs to `lines[i]`; present only when the section has at least one note. */
export type LyricSection = { label: string; lines: string[]; notes?: (LineNote | undefined)[] };
export type Lyric = { slug: string; title: string; album?: string; track?: number; sections: LyricSection[] };

export function parseLyric(slug: string, raw: string): Lyric {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  for (const line of (m?.[1] ?? "").split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].replace(/^"(.*)"$/, "$1");
  }
  const sections: LyricSection[] = [];
  let open: LyricSection | undefined;
  for (const line of (m?.[2] ?? raw).split("\n")) {
    const h = line.match(/^###\s+(.+)$/);
    if (h) {
      open = { label: h[1].trim(), lines: [] };
      sections.push(open);
    } else if (line.trim() || open?.lines.length) {
      if (!open) {
        open = { label: "", lines: [] };
        sections.push(open);
      }
      // A gloss is written after the line as `{romaji | English}`; the line itself stays clean, so structured data and
      // anything that reads `lines` never sees it.
      const gloss = line.match(/^(.*?)\s*\{([^{}|]*)\|([^{}]*)\}\s*$/);
      // `notes` is created when the section gets its first line and every line pushes exactly one entry, so the two
      // arrays are the same length here without any padding.
      const notes = (open.notes ??= []);
      open.lines.push(gloss ? gloss[1].trimEnd() : line.trimEnd());
      notes.push(gloss ? { romaji: gloss[2].trim(), english: gloss[3].trim() } : undefined);
    }
  }
  for (const s of sections) {
    while (s.lines.at(-1) === "") {
      s.lines.pop();
      s.notes?.pop();
    }
    if (!s.notes?.some(Boolean)) delete s.notes;
  }
  return {
    slug,
    title: meta.title ?? slug,
    album: meta.album,
    track: meta.track ? Number(meta.track) : undefined,
    sections,
  };
}

/** A song as plain text: each section's label on its own line, then its lines, a blank line between sections. Glosses are not part of `lines`, so they are not in it. */
export const lyricText = (lyric: Pick<Lyric, "sections">): string =>
  lyric.sections.map((s) => [s.label, ...s.lines].filter(Boolean).join("\n")).join("\n\n");

const slugs = async () => (await fs.readdir(DIR)).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""));

export async function getLyrics(): Promise<Lyric[]> {
  const all = await Promise.all((await slugs()).map((s) => getLyric(s) as Promise<Lyric>));
  return all.sort((a, b) => a.title.localeCompare(b.title));
}

export async function getLyric(slug: string): Promise<Lyric | undefined> {
  if (!/^[a-z0-9-]+$/.test(slug)) return undefined;
  try {
    return parseLyric(slug, await fs.readFile(path.join(DIR, `${slug}.md`), "utf8"));
  } catch {
    return undefined;
  }
}

export async function getLyricSlugs(): Promise<Set<string>> {
  return new Set(await slugs());
}
