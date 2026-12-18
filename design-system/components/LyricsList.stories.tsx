import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { sizedFrame } from "../story-frame";
import { LyricsList, type LyricsListGroup } from "./LyricsList";

// The page around the list sets the width and spacing; the stories use the lyrics page's own (max-w-3xl, px-6).
const meta = {
  title: "Components/LyricsList",
  component: LyricsList,
  decorators: [(Story) => <div className="mx-auto w-full max-w-3xl space-y-10 px-6 py-6"><Story /></div>],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof LyricsList>;
export default meta;
type Story = StoryObj<typeof meta>;

const plain: LyricsListGroup[] = [
  {
    key: "debut",
    title: "Debut Album",
    items: [
      { href: "#first-song", title: "First Song", number: 1 },
      { href: "#second-song", title: "Second Song", number: 2 },
      { href: "#a-song-with-no-track-number", title: "A Song With No Track Number" },
    ],
  },
  { key: "other", title: "More songs", items: [{ href: "#opening-track", title: "Opening Track" }] },
];

const voiced: LyricsListGroup[] = [
  {
    key: "debut",
    title: "Debut Album",
    items: [
      { href: "#first-song", title: "First Song", number: 1, voice: "Axiom" },
      { href: "#second-song", title: "Second Song", number: 2, voice: "Narrator" },
      { href: "#a-title-long-enough-to-wrap-on-a-phone-w", title: "A Title Long Enough To Wrap On A Phone, With A Long Voice Line", number: 3, voice: "An Ensemble Of Several Characters Singing Together" },
      { href: "#a-song-with-no-voice", title: "A Song With No Voice", number: 4 },
    ],
  },
];

export const Default: Story = { args: { groups: plain } };
/** A different singer on each track: the voice sits under the title. A row without one is unchanged. */
export const WithVoices: Story = { args: { groups: voiced } };

/** The plain list inside the sized frames below, which need a real viewport width. */
export const VoicesFrame: Story = { tags: ["!dev", "!autodocs"], args: { groups: voiced } };
const voicesAt = (width: number, height: number) => sizedFrame("Lyrics list with voices", "components-lyricslist--voices-frame", width, height);
export const VoicesPhone: StoryObj = voicesAt(390, 420);
export const VoicesDesktop: StoryObj = voicesAt(1280, 420);
