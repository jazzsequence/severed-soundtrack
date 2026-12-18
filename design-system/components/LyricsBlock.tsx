import type { ReactNode } from "react";

/** A gloss for a line in another language: how it is read, and what it means. */
export type LineNote = { romaji: string; english: string };
/** `notes[i]` belongs to `lines[i]`. A section with no notes renders as plain lines. */
export type LyricSection = { label: string; lines: string[]; notes?: (LineNote | undefined)[] };

type LyricsBlockProps = {
  title: string;
  /** The album, shown above the title only when the song has no `voice`. */
  album?: string;
  /** Who sings it. It is the line above the title, in place of the album. */
  voice?: string;
  /**
   * Quiet prose under the title and above the lyrics (the editable "moment in the game" text). Any children:
   * paragraphs, links, lists, or rich text a parent has already rendered.
   */
  notes?: ReactNode;
  sections: LyricSection[];
};

export function LyricsBlock({ title, album, voice, notes, sections }: LyricsBlockProps) {
  const glossed = sections.some((s) => s.notes?.some(Boolean));
  // The album is on every page of the site already, so when a song has a voice that is what introduces the title.
  const kicker = voice || album;
  return (
    // Wider when a song has glosses, so the notes have a column beside the lines instead of squeezing them.
    <article className={`mx-auto space-y-10 ${glossed ? "max-w-3xl" : "max-w-xl"}`}>
      <header className="space-y-2">
        {kicker && <p className="font-kicker text-2xl text-accent">{kicker}</p>}
        <h1 className="text-metal font-display text-4xl font-extrabold uppercase leading-none tracking-[-0.04em] md:text-5xl">{title}</h1>
        {notes ? (
          // Smaller and muted next to the lyrics, which stay the star; the rule ties it to the title. Held to a reading
          // measure even when a glossed song widens the page.
          <div className="mt-4 max-w-prose space-y-3 border-l-2 border-accent pl-4 text-base leading-7 text-muted [&_a]:text-accent-3 [&_a]:underline [&_a]:underline-offset-4 [&_li+li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
            {notes}
          </div>
        ) : null}
      </header>
      {sections.map((s, i) => (
        <section key={`${i}-${s.label}`} className="space-y-3">
          {s.label && <h2 className="font-display text-xs uppercase tracking-[0.25em] text-accent-2">{s.label}</h2>}
          {s.notes?.some(Boolean) ? (
            <div className="text-lg leading-8">
              {s.lines.map((line, j) => {
                const note = s.notes?.[j];
                return (
                  // From md up a glossed line is two columns, the lyric and its note; below that the note sits under the line.
                  <div key={j} className={note ? "md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] md:items-baseline md:gap-x-8" : undefined}>
                    <span className="block min-h-8 whitespace-pre-line">{line}</span>
                    {note && (
                      <span className="block pb-1 pl-4 text-sm leading-6 text-dim max-md:border-l max-md:border-line md:pl-0">
                        <span lang="ja-Latn" className="italic">{note.romaji}</span>
                        {" · "}
                        {note.english}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="whitespace-pre-line text-lg leading-8">{s.lines.join("\n")}</p>
          )}
        </section>
      ))}
    </article>
  );
}
