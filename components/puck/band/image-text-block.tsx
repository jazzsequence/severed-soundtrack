import { sanitizeRichtextHtml } from "@pantheon-systems/puck-css/sanitize-richtext";
import type { ReactNode } from "react";
import Markdown from "react-markdown";

import { ButtonLink } from "../../../design-system/components/Button";
import { LightboxImage } from "../../../design-system/components/LightboxImage";
import { inlineText, plainText } from "../../../lib/inline-text";
import { moveLegacyMarkdown } from "../../../lib/legacy-markdown";
import { aboutTextRichtextField } from "../../../lib/rich-link-field";
import { richtextIsBlank } from "../../../lib/richtext-html";
import { mediaUrl } from "../../../lib/site/media-url";

/**
 * The words are typed right on the page: label, title, button label and the text. In the editor Puck hands `render` an editable
 * element where the public page gets the string, so those props are `ReactNode` (see `lib/inline-text.ts`).
 */
type Props = {
  imageUrl?: string;
  imageAlt?: string;
  imageSide?: "left" | "right";
  kicker?: ReactNode;
  title?: ReactNode;
  /** Make the title the page's h1. Exactly one block per page should; the rest stay h2. */
  titleLevel?: "h1" | "h2";
  /** Rich text: bold, italic, links and lists, no headings (the title is the heading). */
  text?: ReactNode;
  /** The words before `text` was rich text: Markdown. Still rendered when `text` has none; not a field any more (see `lib/legacy-markdown.ts`). */
  body?: string;
  ctaLabel?: ReactNode;
  ctaHref?: string;
};

const LINK_CLASS = "[&_a]:text-accent-3 [&_a]:underline [&_a]:underline-offset-4";
// Tailwind's reset removes the space between paragraphs and the bullets from lists, so both are put back here.
const TEXT_CLASS = `text-lg leading-8 text-muted [&_p+*]:mt-4 [&_ul+*]:mt-4 [&_ol+*]:mt-4 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5 [&_li+li]:mt-1 ${LINK_CLASS}`;

function Words({ text, body }: { text: ReactNode; body?: string }) {
  if (!richtextIsBlank(text)) {
    // A stored string is sanitised; the public page and the editor hand over an already-built node, which is not.
    return (
      <div className={TEXT_CLASS}>
        {typeof text === "string" ? <div dangerouslySetInnerHTML={{ __html: sanitizeRichtextHtml(text) }} /> : text}
      </div>
    );
  }
  if (!body) return null;
  return (
    <div className={`space-y-4 text-lg leading-8 text-muted ${LINK_CLASS}`}>
      <Markdown>{body}</Markdown>
    </div>
  );
}

/**
 * A photo beside a block of text. Use it for the About page. The label, title, text and button label are typed on the page; the
 * photo, its position, the heading level and the button link are in the side panel.
 *
 * Pages made when the text was a Markdown box hold it in `body`. They render from it as before, and when one is opened in the
 * editor `resolveData` moves the words into the Text field (Markdown to HTML, same words) so they can be edited in place; the page is
 * only changed in P1 when the editor saves it.
 */
export const imageTextBlock = {
  label: "Image and text",
  fields: {
    imageUrl: { type: "text" as const, label: "Image URL" },
    imageAlt: { type: "text" as const, label: "Image description (for screen readers)" },
    imageSide: {
      type: "radio" as const,
      label: "Image position",
      options: [
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
      ],
    },
    kicker: inlineText("Small label above the title", "Small label"),
    title: inlineText("Title", "Title"),
    titleLevel: {
      type: "radio" as const,
      label: "Title is the page heading (h1)?",
      options: [
        { label: "No (h2)", value: "h2" },
        { label: "Yes (h1)", value: "h1" },
      ],
    },
    text: aboutTextRichtextField,
    ctaLabel: inlineText("Button label (optional)", "Button label"),
    ctaHref: { type: "text" as const, label: "Button link" },
  },
  defaultProps: { imageUrl: "", imageAlt: "", imageSide: "left" as const, kicker: "", title: "", titleLevel: "h2" as const, text: "", ctaLabel: "", ctaHref: "" },
  resolveData: ({ props }: { props: Record<string, unknown> }) => ({ props: moveLegacyMarkdown("ImageTextBlock", props) }),
  render: ({ imageUrl, imageAlt, imageSide, kicker, title, titleLevel, text, body, ctaLabel, ctaHref }: Props) => {
    const Title = titleLevel === "h1" ? "h1" : "h2";
    return (
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className={`grid items-start gap-10 ${imageUrl ? "md:grid-cols-[22rem_1fr]" : ""}`}>
          {imageUrl ? (
            // The order class sits on this wrapper: inside the lightbox the image is no longer a grid child.
            <div className={imageSide === "right" ? "md:order-2" : ""}>
              <LightboxImage
                src={mediaUrl(imageUrl, 1000)}
                alt={imageAlt || plainText(title) || "Photo"}
                loading="lazy"
                decoding="async"
                className="w-full rounded-card border border-line"
              />
            </div>
          ) : null}
          <div className="space-y-5">
            {kicker ? <p className="font-kicker text-3xl text-accent">{kicker}</p> : null}
            {title ? (
              <Title className="text-metal font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] md:text-6xl">
                {title}
              </Title>
            ) : null}
            <Words text={text} body={body} />
            {ctaLabel && ctaHref ? <ButtonLink href={ctaHref}>{ctaLabel}</ButtonLink> : null}
          </div>
        </div>
      </div>
    );
  },
};
