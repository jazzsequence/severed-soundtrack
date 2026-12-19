import type { ReactNode } from "react";

import { SectionHeading } from "../../../design-system/components/SectionHeading";
import { inlineText, inlineTextarea, withLineBreaks } from "../../../lib/inline-text";

/** Typed on the page, so in the editor these are editable elements rather than strings (see `lib/inline-text.ts`). */
type Props = { kicker?: ReactNode; title?: ReactNode; intro?: ReactNode };

/** The page title. Every page needs exactly one, so this is the h1. */
export const pageHeadingBlock = {
  label: "Page heading",
  fields: {
    kicker: inlineText("Small label above the title", "Small label"),
    title: inlineText("Title", "Page title"),
    intro: inlineTextarea("Intro (optional)", "Intro"),
  },
  defaultProps: { kicker: "", title: "Page title", intro: "" },
  render: ({ kicker, title, intro }: Props) => (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-6 pt-14">
      <SectionHeading as="h1" kicker={kicker || undefined}>
        {title || "Page title"}
      </SectionHeading>
      {intro ? <p className="max-w-xl text-lg text-muted">{withLineBreaks(intro)}</p> : null}
    </div>
  ),
};
