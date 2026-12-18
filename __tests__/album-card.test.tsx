import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AlbumCard } from "../design-system/components/AlbumCard";

const card = (trackCount?: number) => renderToStaticMarkup(<AlbumCard title="Debut" year={2026} cover="images/placeholder-cover.png" trackCount={trackCount} />);

describe("AlbumCard track count", () => {
  it("prints the count after the year, singular for one", () => {
    expect(card(3)).toContain("2026 · 3 tracks");
    expect(card(1)).toContain("2026 · 1 track<");
  });

  it("shows the year alone when trackCount is left out or 0", () => {
    for (const html of [card(), card(0)]) {
      expect(html).toContain(">2026</p>");
      expect(html).not.toMatch(/\d track/);
    }
  });

  it("falls back to Unreleased with no year, count or not", () => {
    const html = renderToStaticMarkup(<AlbumCard title="Demo" cover="images/placeholder-cover.png" />);
    expect(html).toContain(">Unreleased</p>");
  });
});
