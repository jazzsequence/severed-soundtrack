/** A gloss for a line in another language: how it is read, and what it means. */
export type LineNote = { romaji: string; english: string };
/** `notes[i]` belongs to `lines[i]`. A section with no notes renders as plain lines. */
export type LyricSection = { label: string; lines: string[]; notes?: (LineNote | undefined)[] };

export function LyricsBlock({ title, album, voice, sections }: { title: string; album?: string; /** Who sings it; shown under the title. */ voice?: string; sections: LyricSection[] }) {
  const glossed = sections.some((s) => s.notes?.some(Boolean));
  return (
    // Wider when a song has glosses, so the notes have a column beside the lines instead of squeezing them.
    <article className={`mx-auto space-y-10 ${glossed ? "max-w-3xl" : "max-w-xl"}`}>
      <header className="space-y-2">
        {album && <p className="font-kicker text-2xl text-accent">{album}</p>}
        <h1 className="text-metal font-display text-4xl font-extrabold uppercase leading-none tracking-[-0.04em] md:text-5xl">{title}</h1>
        {voice && (
          <p className="text-lg text-muted">
            <span className="mr-2 font-display text-xs uppercase tracking-[0.25em] text-accent-2">Voice</span>
            {voice}
          </p>
        )}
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
