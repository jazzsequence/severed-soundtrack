export type LyricSection = { label: string; lines: string[] };

export function LyricsBlock({ title, album, voice, sections }: { title: string; album?: string; /** Who sings it; shown under the title. */ voice?: string; sections: LyricSection[] }) {
  return (
    <article className="mx-auto max-w-xl space-y-10">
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
          <p className="whitespace-pre-line text-lg leading-8">{s.lines.join("\n")}</p>
        </section>
      ))}
    </article>
  );
}
