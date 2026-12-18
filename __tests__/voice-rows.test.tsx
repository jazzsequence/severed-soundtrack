import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LyricsBlock } from "../design-system/components/LyricsBlock";
import { TrackRow } from "../design-system/components/TrackRow";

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

  it("puts the voice above the lyrics title, with no label", () => {
    const html = renderToStaticMarkup(<LyricsBlock title="Green Carpet" album="Severed" voice="Gordon" sections={sections} />);
    expect(html).toMatch(/<p class="font-kicker[^"]*">Gordon<\/p><h1[^>]*>Green Carpet<\/h1>/);
    expect(html).not.toContain("Voice");
  });

  it("shows the album as the line above the title only when there is no voice", () => {
    const withVoice = renderToStaticMarkup(<LyricsBlock title="Green Carpet" album="Severed" voice="Gordon" sections={sections} />);
    expect(withVoice).not.toContain("Severed");
    expect(withVoice.match(/font-kicker/g)).toHaveLength(1);
    const without = renderToStaticMarkup(<LyricsBlock title="Green Carpet" album="Severed" sections={sections} />);
    expect(without).toMatch(/<p class="font-kicker[^"]*">Severed<\/p><h1/);
    expect(without.match(/font-kicker/g)).toHaveLength(1);
  });

  it("has no line above the title when there is neither a voice nor an album", () => {
    expect(renderToStaticMarkup(<LyricsBlock title="Green Carpet" sections={sections} />)).not.toContain("font-kicker");
  });
});
