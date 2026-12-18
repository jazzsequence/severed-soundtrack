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

  it("labels the voice on the lyrics page, and shows nothing without one", () => {
    expect(renderToStaticMarkup(<LyricsBlock title="Green Carpet" voice="Gordon" sections={sections} />)).toMatch(/Voice<\/span>Gordon/);
    expect(renderToStaticMarkup(<LyricsBlock title="Green Carpet" sections={sections} />)).not.toContain("Voice");
  });
});
