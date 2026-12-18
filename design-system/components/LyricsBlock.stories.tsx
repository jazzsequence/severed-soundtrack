import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { sizedFrame } from "../story-frame";
import { LyricsBlock } from "./LyricsBlock";

const meta = { title: "Components/LyricsBlock", component: LyricsBlock } satisfies Meta<typeof LyricsBlock>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  args: {
    title: "First Song",
    album: "Debut Album",
    sections: [
      { label: "Verse 1", lines: ["Placeholder line one", "Placeholder line two"] },
      { label: "Chorus", lines: ["Placeholder chorus line one", "Placeholder chorus line two"] },
    ],
  },
};

const glossed: StoryObj<typeof meta>["args"] = {
  title: "Green Carpet",
  album: "Severed",
  sections: [
    {
      label: "Chorus",
      lines: ["Take the number", "It hurts", "(いたい)", "Take the number", "Stay up", "(はなせない)", "Let go", "Go under"],
      notes: [undefined, undefined, { romaji: "itai", english: "it hurts" }, undefined, undefined, { romaji: "hanasenai", english: "can't let go" }, undefined, undefined],
    },
    { label: "Verse 3", lines: ["Every one burns the hand", "Every one holds him up", "They don't say what they're made of"] },
    {
      label: "Verse 3",
      lines: ["ぼくは いちばん はやいんだ", "ぐるぐる はしって かわしてやる", "やくそくだよ"],
      notes: [
        { romaji: "boku wa ichiban hayai n da", english: "I'm the fastest" },
        { romaji: "guruguru hashitte kawashite yaru", english: "I'll run in circles and dodge them" },
        { romaji: "yakusoku da yo", english: "it's a promise" },
      ],
    },
  ],
};

/** A song with a few Japanese lines: the note sits in a quiet column beside the line (romaji in italics, then English). */
export const WithTranslations: StoryObj<typeof meta> = { args: glossed };

/** The plain lyrics page inside the sized frames below, which need a real viewport width for the media queries. */
export const TranslationsFrame: StoryObj<typeof meta> = { tags: ["!dev", "!autodocs"], args: glossed, parameters: { layout: "padded" } };
const translationsAt = (width: number, height: number) => sizedFrame("Lyrics with translations", "components-lyricsblock--translations-frame", width, height);
export const TranslationsPhone: StoryObj = translationsAt(390, 844);
export const TranslationsTablet: StoryObj = translationsAt(768, 1024);
export const TranslationsDesktop: StoryObj = translationsAt(1280, 800);

/** The voice is the line above the title, in the kicker style the album had; the album is not shown when there is a voice. */
export const WithVoice: StoryObj<typeof meta> = { args: { ...Default.args, voice: "Gordon" } };

const shortNotes = <p>Sung in the car park, before anyone knew what was in the boot.</p>;
const longNotes = (
  <>
    <p>The party reaches the service entrance at night. The lights are on a timer and the door is propped open with a folded flyer, which is the first sign someone has been here before them.</p>
    <p>
      Play it as they cross the loading bay. The <a href="https://example.org/map">map of the lower floors</a> is on the table if anyone asks where the stairs go.
    </p>
  </>
);

/** Notes sit under the title in quiet prose with a rule in the accent. With no voice the album is still the line above the title. */
export const WithNotes: StoryObj<typeof meta> = { args: { ...Default.args, notes: shortNotes } };
export const WithVoiceAndNotes: StoryObj<typeof meta> = { args: { ...Default.args, voice: "Gordon", notes: longNotes } };
/** What a parent that renders rich text hands in: a list, emphasis and a link, not only paragraphs. */
export const NotesWithRichText: StoryObj<typeof meta> = {
  args: {
    ...Default.args,
    voice: "Gordon",
    notes: (
      <>
        <p>
          Cue it when the lift stops. <em>Nobody</em> is meant to know the <strong>second</strong> floor exists.
        </p>
        <ul>
          <li>Roll for Awareness before the chorus.</li>
          <li>
            The <a href="https://example.org/handout">handout</a> goes on the table at the bridge.
          </li>
        </ul>
      </>
    ),
  },
};
export const WithTranslationsVoiceAndNotes: StoryObj<typeof meta> = { args: { ...glossed, voice: "Gordon", notes: longNotes } };

/** The plain page inside the sized frames below, with the longest header the page has to carry. */
export const HeaderFrame: StoryObj<typeof meta> = {
  tags: ["!dev", "!autodocs"],
  args: { ...Default.args, title: "A Song Title Long Enough To Wrap On A Phone", voice: "An Ensemble Of Several Characters Singing Together", notes: longNotes },
  parameters: { layout: "padded" },
};
const headerAt = (width: number, height: number) => sizedFrame("Lyrics header", "components-lyricsblock--header-frame", width, height);
export const HeaderPhone: StoryObj = headerAt(390, 844);
export const HeaderTablet: StoryObj = headerAt(768, 700);
export const HeaderDesktop: StoryObj = headerAt(1280, 700);

/** A glossed song with a voice and notes: the widest page, so the notes must stay at a reading measure. */
export const GlossedHeaderFrame: StoryObj<typeof meta> = {
  tags: ["!dev", "!autodocs"],
  args: { ...glossed, voice: "An Ensemble Of Several Characters Singing Together", notes: longNotes },
  parameters: { layout: "padded" },
};
const glossedHeaderAt = (width: number, height: number) => sizedFrame("Glossed lyrics with a voice and notes", "components-lyricsblock--glossed-header-frame", width, height);
export const GlossedHeaderPhone: StoryObj = glossedHeaderAt(390, 844);
export const GlossedHeaderTablet: StoryObj = glossedHeaderAt(768, 1024);
export const GlossedHeaderDesktop: StoryObj = glossedHeaderAt(1280, 800);
