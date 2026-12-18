import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TrackList } from "../components/site/track-list";
import { LyricsBlock } from "../design-system/components/LyricsBlock";
import { TrackRow } from "../design-system/components/TrackRow";
import albums from "../data/albums.json";
import { getCatalog, trackVoice } from "../lib/site/catalog";

const sections = [{ label: "Verse", lines: ["one"] }];

describe("voice", () => {
  it("shows who sings a track under its title", () => {
    const html = renderToStaticMarkup(<TrackRow number={1} title="Orientation" voice="Axiom" duration="3:58" />);
    expect(html.match(/<p[ >]/g)).toHaveLength(2);
    expect(html.indexOf("Axiom")).toBeGreaterThan(html.indexOf("Orientation"));
  });

  it("leaves the row as it was when there is no voice", () => {
    const html = renderToStaticMarkup(<TrackRow number={1} title="Orientation" duration="3:58" />);
    expect(html.match(/<p[ >]/g)).toHaveLength(1);
  });

  it("labels the voice on the lyrics page, and shows nothing without one", () => {
    expect(renderToStaticMarkup(<LyricsBlock title="Green Carpet" voice="Gordon" sections={sections} />)).toMatch(/Voice<\/span>Gordon/);
    expect(renderToStaticMarkup(<LyricsBlock title="Green Carpet" sections={sections} />)).not.toContain("Voice");
  });

  it("finds a track's voice from its slug, and has none for a slug that is not a track", () => {
    for (const t of albums.flatMap((a) => a.tracks)) expect(trackVoice(t.slug), t.slug).toBe(t.voice);
    expect(trackVoice("not-a-track")).toBeUndefined();
  });

  it("shows every track's voice in the track list", async () => {
    const tracks = (await getCatalog()).flatMap((a) => a.tracks);
    const html = renderToStaticMarkup(<TrackList tracks={tracks} />);
    // A paragraph for every title, one more for each voice, and the "no audio" label on rows that have none (the test bucket is empty).
    expect(html.match(/<p[ >]/g)).toHaveLength(tracks.length + tracks.filter((t) => t.voice).length + tracks.filter((t) => !t.hasAudio).length);
    // And each voice sits after its own title.
    const cold = tracks.find((t) => t.slug === "cold-boot");
    expect(html.indexOf(`>${cold?.voice}<`)).toBeGreaterThan(html.indexOf(`>${cold?.title}<`));
  });

  it("gives a lyric page the voice of the track with its slug", async () => {
    const { default: LyricPage } = await import("../app/(site)/lyrics/[slug]/page");
    const html = renderToStaticMarkup(await LyricPage({ params: Promise.resolve({ slug: "cold-boot" }) }));
    const voice = trackVoice("cold-boot");
    expect(voice).toBeTruthy();
    expect(html).toContain(voice as string);
  });
});
