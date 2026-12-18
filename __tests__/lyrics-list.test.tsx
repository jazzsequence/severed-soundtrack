import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LyricsList } from "../design-system/components/LyricsList";

const group = (items: { href: string; title: string; number?: number; voice?: string }[]) => [{ key: "k", title: "Release", items }];

describe("LyricsList", () => {
  it("links each song, zero-pads the track number and titles the group", () => {
    const html = renderToStaticMarkup(<LyricsList groups={group([{ href: "/lyrics/a", title: "Alpha", number: 3 }])} />);
    expect(html).toContain('href="/lyrics/a"');
    expect(html).toContain(">03<");
    expect(html).toContain(">Release<");
  });

  it("shows who sings a song under its title, and nothing extra without a voice", () => {
    const withVoice = renderToStaticMarkup(<LyricsList groups={group([{ href: "/lyrics/a", title: "Alpha", voice: "Axiom" }])} />);
    expect(withVoice.indexOf("Axiom")).toBeGreaterThan(withVoice.indexOf("Alpha"));
    const without = renderToStaticMarkup(<LyricsList groups={group([{ href: "/lyrics/a", title: "Alpha" }])} />);
    expect(without).not.toContain("text-muted");
  });
});
