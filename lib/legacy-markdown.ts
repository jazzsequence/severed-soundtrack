import { micromark } from "micromark";
import type { ReactNode } from "react";

import { richtextIsBlank } from "./richtext-html";

/**
 * Blocks whose words were once Markdown in one prop and are now rich text (HTML) in another, so they can be edited right on the page.
 * `from` is the old prop and `to` the new one. A page saved before the change still holds `from`; the block keeps rendering it, and
 * the words move into `to` (same text, Markdown turned into HTML) when the page is opened in the editor or a page is built for P1.
 * `from` is no longer a registered field, which is why the builder drops it: P1's `create_page` refuses a prop the registry lacks.
 */
export const LEGACY_MARKDOWN: Record<string, { from: string; to: string }> = {
  ArticleBlock: { from: "markdown", to: "body" },
  ImageTextBlock: { from: "body", to: "text" },
};

/**
 * `props` with the legacy Markdown moved into the rich text prop, when that has no words yet and the Markdown has some. The old prop
 * is emptied rather than deleted: Puck merges what `resolveData` returns over the saved props, so a missing key would not remove it.
 * Never overwrites words that are already in the rich text prop. Returns `props` itself when there is nothing to move.
 */
export function moveLegacyMarkdown(type: string, props: Record<string, unknown>): Record<string, unknown> {
  const rule = LEGACY_MARKDOWN[type];
  if (!rule) return props;
  const markdown = props[rule.from];
  if (typeof markdown !== "string" || markdown.trim() === "" || !richtextIsBlank(props[rule.to] as ReactNode)) return props;
  return { ...props, [rule.to]: micromark(markdown), [rule.from]: "" };
}

/** `props` as P1's `create_page` takes them: the legacy Markdown moved into the rich text prop, and the legacy prop gone. */
export function withoutLegacyMarkdown(type: string, props: Record<string, unknown>): Record<string, unknown> {
  const rule = LEGACY_MARKDOWN[type];
  if (!rule) return props;
  const { [rule.from]: _legacy, ...rest } = moveLegacyMarkdown(type, props);
  return rest;
}
