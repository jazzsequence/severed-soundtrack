import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { sizedFrame } from "../story-frame";
import { AlbumCard } from "./AlbumCard";

const meta = {
  title: "Components/AlbumCard",
  component: AlbumCard,
  // No trackCount here: it is optional, and the stories that show a count pass their own.
  args: { title: "Debut Album", year: 2026, cover: "images/placeholder-cover.png" },
  decorators: [(Story, { parameters }) => (parameters.fullWidth ? <Story /> : <div className="w-72"><Story /></div>)],
} satisfies Meta<typeof AlbumCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Featured: Story = { args: { featured: true, trackCount: 3 } };
export const Standard: Story = { args: { title: "First EP", cover: "images/placeholder-cover.png", trackCount: 2 } };
// One track: the count is singular.
export const SingleTrack: Story = { args: { title: "A Single", trackCount: 1 } };

// A release whose tracklist is still growing leaves trackCount out: the line under the title is the year and nothing else.
export const NoTrackCount: Story = { args: { featured: true } };
export const NoTrackCountUnreleased: Story = { args: { title: "Unreleased", year: undefined } };

/** Cards with no count in the albums grid (same columns and gutter as the site's albums page), inside the sized frames below. */
export const NoTrackCountGridFrame: Story = {
  tags: ["!dev", "!autodocs"],
  parameters: { layout: "fullscreen", fullWidth: true },
  decorators: [(Story) => <div className="mx-auto w-full max-w-6xl px-6 py-6"><Story /></div>],
  render: () => (
    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
      <AlbumCard title="Debut Album" year={2026} cover="images/placeholder-cover.png" featured headingLevel="h2" href="#debut" />
      <AlbumCard title="First EP" year={2025} cover="images/placeholder-cover.png" headingLevel="h2" href="#first-ep" />
      <AlbumCard title="Unreleased" cover="images/placeholder-cover.png" headingLevel="h2" href="#unreleased" />
    </div>
  ),
};
// fullWidth keeps the meta's one-card-wide wrapper off the frame, which would clip it.
const gridAt = (width: number, height: number): StoryObj => {
  const frame = sizedFrame("Album cards with no track count", "components-albumcard--no-track-count-grid-frame", width, height);
  return { ...frame, parameters: { ...frame.parameters, fullWidth: true } };
};
export const NoTrackCountPhone: StoryObj = gridAt(390, 1400);
export const NoTrackCountDesktop: StoryObj = gridAt(1280, 500);
