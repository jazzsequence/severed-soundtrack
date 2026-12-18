import type { StoryObj } from "@storybook/nextjs-vite";

/**
 * A story that shows another story (`storyId`) inside an iframe of a fixed size. Storybook's viewport toolbar only
 * applies in the manager, and a page's media queries need a real viewport of that width, so the sized stories (hero,
 * lyrics, track rows) render the plain story in a frame instead. It lives outside `components/` because
 * `__tests__/design-system-coverage.test.ts` treats every non-story file there as a component to map to a block.
 */
export const sizedFrame = (label: string, storyId: string, width: number, height: number): StoryObj => ({
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ overflow: "auto" }}>
      <p style={{ margin: "0 0 8px", font: "12px monospace", color: "var(--color-metal-lo)" }}>{width} x {height}</p>
      <iframe title={`${label} at ${width} x ${height}`} src={`iframe.html?id=${storyId}&viewMode=story`} width={width} height={height} style={{ border: 0, outline: "1px solid #2a2840", display: "block" }} />
    </div>
  ),
});
