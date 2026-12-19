import { sanitizeRichtextHtml } from "@pantheon-systems/puck-css/sanitize-richtext";
import { isValidElement, type ReactNode } from "react";

import { LyricsBlock, type LineNote, type LyricSection } from "../../../design-system/components/LyricsBlock";
import { notesRichtextField } from "../../../lib/rich-link-field";

const text = (value: unknown) => (typeof value === "string" ? value : "");

const toNote = (value: unknown): LineNote | undefined => {
  if (!value || typeof value !== "object") return undefined;
  const { romaji, english } = value as Record<string, unknown>;
  return typeof romaji === "string" && typeof english === "string" ? { romaji, english } : undefined;
};

/**
 * The song's sections, from the one prop `{{ lyric.sections }}` fills in. Resolved, it is an array of `{ label, lines, notes? }`
 * (a gloss-less line holds `null` in `notes`, which survives JSON). Before that it is the text of the binding, and for a song the
 * datasource has nothing for it is "": neither is a list, so both give no sections rather than half a page.
 * `notes[i]` belongs to `lines[i]`, so lines are never dropped from the middle, only blanked.
 */
export function toSections(value: unknown): LyricSection[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry): LyricSection[] => {
    if (!entry || typeof entry !== "object") return [];
    const { label, lines, notes } = entry as Record<string, unknown>;
    if (!Array.isArray(lines)) return [];
    const glosses = Array.isArray(notes) ? notes.map(toNote) : [];
    return [{ label: text(label), lines: lines.map(text), ...(glosses.some(Boolean) ? { notes: glosses } : {}) }];
  });
}

/**
 * The HTML behind a rich text value, wherever Puck has put it: the stored string itself, or the `content` of the renderer
 * element Puck builds from it on the public page (wrapped in Suspense, hence the walk down through `children`).
 * Undefined when it is something else, such as a tiptap document, which cannot be judged here and is treated as present.
 */
function richtextHtml(node: ReactNode): string | undefined {
  if (typeof node === "string") return node;
  if (!isValidElement(node)) return undefined;
  const { content, children } = node.props as { content?: unknown; children?: ReactNode };
  return typeof content === "string" ? content : richtextHtml(children);
}

/** No node, or one whose HTML has no text in it (an editor that was cleared leaves `<p></p>`). */
export function notesAreBlank(notes: ReactNode): boolean {
  if (notes === null || notes === undefined || notes === false) return true;
  const html = richtextHtml(notes);
  return html !== undefined && html.replace(/<[^>]*>|&nbsp;|&#160;|\s/g, "") === "";
}

/**
 * The notes, as the design-system block takes them. A stored string is sanitised first; anything else is a node Puck has already
 * built (from the field's own schema, which has no headings, so a heading pasted into a note is dropped there).
 * The wrapper spaces the paragraphs, because the renderer nests them two divs deep where the block's own spacing does not reach.
 */
function Notes({ notes }: { notes: ReactNode }) {
  return (
    <div className="[&_ol+*]:mt-3 [&_p+*]:mt-3 [&_ul+*]:mt-3">
      {typeof notes === "string" ? <div dangerouslySetInnerHTML={{ __html: sanitizeRichtextHtml(notes) }} /> : notes}
    </div>
  );
}

type Props = { title?: string; voice?: string; album?: string; sections?: unknown; notes?: ReactNode; puck?: { isEditing?: boolean } };

/**
 * A song's lyrics page: the title, who sings it, a "moment in the game" note, and the lyrics themselves with their glosses.
 * Its defaults are the `lyric` datasource, so dropped onto a page at `/lyrics/:slug` it shows whichever song the address names.
 * The same block on a page at `/lyrics/<song>` shows that song with notes of its own.
 */
export const songLyricsBlock = {
  label: "Song lyrics",
  fields: {
    title: { type: "text" as const, label: "Title (this is the page's h1)" },
    voice: { type: "text" as const, label: "Who sings it (small label above the title)" },
    album: { type: "text" as const, label: "Album (shown above the title only when there is no voice)" },
    sections: { type: "textarea" as const, label: "Lyrics (keep {{ lyric.sections }} to fill them in from the song)" },
    notes: notesRichtextField,
  },
  defaultProps: {
    title: "{{ lyric.title }}",
    voice: "{{ lyric.voice }}",
    album: "{{ lyric.albumTitle }}",
    sections: "{{ lyric.sections }}",
    notes: "",
  },
  render: ({ title, voice, album, sections, notes, puck }: Props) => (
    <div className="mx-auto w-full max-w-3xl px-6 pb-14 pt-12">
      <LyricsBlock
        title={text(title)}
        voice={text(voice) || undefined}
        album={text(album) || undefined}
        sections={toSections(sections)}
        // In the editor the empty field stays on the page: it is what the writer clicks to type in.
        notes={puck?.isEditing || !notesAreBlank(notes) ? <Notes notes={notes} /> : undefined}
      />
    </div>
  ),
};
