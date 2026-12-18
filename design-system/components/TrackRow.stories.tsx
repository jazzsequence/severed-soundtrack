import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { sizedFrame } from "../story-frame";
import { TrackRow } from "./TrackRow";

const meta = {
  title: "Components/TrackRow",
  component: TrackRow,
  // The site's rows always have the queue button, so every story shows it (it is hidden only when there is no audio).
  args: { number: 7, title: "First Song", duration: "3:58", lyricsHref: "#", onQueue: () => {} },
  decorators: [(Story, { parameters }) => (parameters.fullWidth ? <Story /> : <ul className="w-[36rem] max-w-full"><Story /></ul>)],
} satisfies Meta<typeof TrackRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Playing: Story = { args: { current: true, playing: true } };
export const Paused: Story = { args: { current: true, playing: false } };
// The check the queue button shows for a moment after the track is added (the player owns the timer).
export const JustQueued: Story = { args: { justQueued: true } };
export const NoAudioYet: Story = { args: { hasAudio: false, number: 3, title: "Third Song" } };

// A soundtrack has a different voice on each track: the name sits under the title, one line, truncated like the title.
export const WithVoice: Story = { args: { voice: "Gordon" } };
export const WithVoiceNoAudio: Story = { args: { voice: "Narrator", hasAudio: false, number: 3, title: "Third Song" } };
export const LongTitleAndVoice: Story = { args: { title: "A Track Title Long Enough To Run Out Of Room On A Phone", voice: "An Ensemble Of Several Characters Singing Together" } };

/** A short tracklist with a voice on each row, inside the sized frames below, which need a real viewport width. */
export const VoicesFrame: Story = {
  tags: ["!dev", "!autodocs"],
  // The site's own container width and gutter (px-6), so the desktop frame is not capped at the meta's 36rem list.
  parameters: { layout: "fullscreen", fullWidth: true },
  decorators: [(Story) => <div className="px-6"><Story /></div>],
  render: () => (
    <ol className="border-t border-line">
      <TrackRow number={1} title="Orientation" voice="Axiom" duration="3:58" lyricsHref="#" onQueue={() => {}} />
      <TrackRow number={2} title="Progress Bar" voice="Narrator" duration="2:41" lyricsHref="#" onQueue={() => {}} />
      <TrackRow number={3} title="A Track Title Long Enough To Run Out Of Room On A Phone" voice="An Ensemble Of Several Characters Singing Together" hasAudio={false} lyricsHref="#" />
    </ol>
  ),
};
const voicesAt = (width: number, height: number) => sizedFrame("Track rows with voices", "components-trackrow--voices-frame", width, height);
export const VoicesPhone: StoryObj = voicesAt(390, 420);
export const VoicesDesktop: StoryObj = voicesAt(1280, 420);
