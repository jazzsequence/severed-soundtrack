import { AppLink } from "./AppLink";

export type LyricsListItem = {
  href: string;
  title: string;
  /** Track number on its release, shown at the right edge. */
  number?: number;
  /** Who sings it; shown under the title. A row looks as it always did without one. */
  voice?: string;
};
export type LyricsListGroup = { key: string; title: string; items: LyricsListItem[] };

/** The lyrics index: songs grouped by release, each a link to its lyrics. Renders the sections only, so the page or block around it sets the width and spacing. */
export function LyricsList({ groups }: { groups: LyricsListGroup[] }) {
  return (
    <>
      {groups.map((g) => (
        <section key={g.key} className="space-y-3">
          <h2 className="font-display text-xs uppercase tracking-[0.25em] text-accent-2">{g.title}</h2>
          <ul className="divide-y divide-line border-y border-line">
            {g.items.map((l) => (
              <li key={l.href}>
                <AppLink href={l.href} className="flex items-baseline justify-between gap-4 py-3 hover:text-accent">
                  <span className="min-w-0">
                    <span className="block text-lg">{l.title}</span>
                    {l.voice && <span className="block text-sm text-muted">{l.voice}</span>}
                  </span>
                  {l.number && <span className="text-sm tabular-nums text-dim">{String(l.number).padStart(2, "0")}</span>}
                </AppLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
