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

export const WithVoice: StoryObj<typeof meta> = { args: { ...Default.args, voice: "Gordon" } };

/** The plain page inside the sized frames below. */
export const VoiceFrame: StoryObj<typeof meta> = { tags: ["!dev", "!autodocs"], args: { ...Default.args, title: "A Song Title Long Enough To Wrap On A Phone", voice: "An Ensemble Of Several Characters" }, parameters: { layout: "padded" } };
const voiceAt = (width: number, height: number) => sizedFrame("Lyrics with a voice", "components-lyricsblock--voice-frame", width, height);
export const VoicePhone: StoryObj = voiceAt(390, 560);
export const VoiceDesktop: StoryObj = voiceAt(1280, 560);
