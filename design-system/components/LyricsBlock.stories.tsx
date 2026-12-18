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

export const WithVoice: StoryObj<typeof meta> = { args: { ...Default.args, voice: "Gordon" } };

/** The plain page inside the sized frames below. */
export const VoiceFrame: StoryObj<typeof meta> = { tags: ["!dev", "!autodocs"], args: { ...Default.args, title: "A Song Title Long Enough To Wrap On A Phone", voice: "An Ensemble Of Several Characters" }, parameters: { layout: "padded" } };
const voiceAt = (width: number, height: number) => sizedFrame("Lyrics with a voice", "components-lyricsblock--voice-frame", width, height);
export const VoicePhone: StoryObj = voiceAt(390, 560);
export const VoiceDesktop: StoryObj = voiceAt(1280, 560);
