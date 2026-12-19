import { cloneElement, createElement, isValidElement, type ReactElement, type ReactNode } from "react";

/**
 * Text typed right on the page in the editor, for short copy: a title, a label above it, a line of text, a button's words.
 *
 * `contentEditable` makes Puck draw the field's value as an editable span inside the block's own element (the h1, the p), and write
 * what is typed back as a plain string. So the stored value is the same string it always was and nothing about a page already saved
 * changes. Two things follow for a block that uses these:
 *  - in the editor the block's `render` gets that span (an element) where the public page gets the string, so its props are typed
 *    `ReactNode`, and a string is only read through `plainText` (an `alt`, never a `key`);
 *  - an empty span has no width, so each field has a `placeholder` that shows on the page while it is empty, or there would be
 *    nothing to click.
 * The editor's side panel still has the same field, for anyone who prefers a form.
 *
 * Registered with P1 exactly like a plain `text` or `textarea` field: the registry records only a field's type, name and label
 * (`serializeField` in puck-css), so none of this changes what P1 knows about a block.
 *
 * `inlineText` is one line (Enter does nothing); `inlineTextarea` lets Enter make a line break, which a published page shows as a
 * space unless the block keeps line breaks.
 */
export const inlineText = (label: string, placeholder: string) => ({ type: "text" as const, label, placeholder, contentEditable: true });
export const inlineTextarea = (label: string, placeholder: string) => ({ type: "textarea" as const, label, placeholder, contentEditable: true });

/** The words of a prop that is a string on the public page and an editable element in the editor ("" for the element). */
export const plainText = (value: unknown): string => (typeof value === "string" ? value : "");

/**
 * A prop that shows words from elsewhere (the catalog) when it is blank. Blank means no words, so a typed space does not hide them.
 *  - On the public page the prop is the string: it is returned, or `fallback` when it has no words.
 *  - In the editor it is the editable element. While it is empty it shows `fallback` as its placeholder, so the page shows what
 *    a visitor sees, in the placeholder's look, and a click types over it; clearing it again goes back to the fallback. (Puck draws a
 *    placeholder with CSS `:empty`, so a field holding only spaces shows blank on the canvas, while the public page shows the fallback.) The words
 *    of the element are its `value` prop (what Puck's `InlineTextField` is given), so a Puck change to that is a placeholder that
 *    reads as the field's own and nothing worse.
 * Nothing is written to the page's data for the fallback: a page keeps following the catalog until someone types over it.
 */
export function textOrFallback(value: ReactNode, fallback: string): ReactNode {
  if (typeof value === "string") return value.trim() === "" ? fallback : value;
  if (!isValidElement(value)) return fallback;
  const typed = (value.props as { value?: unknown }).value;
  if (typeof typed === "string" && typed.trim() !== "") return value;
  return cloneElement(value as ReactElement<{ placeholder?: string }>, { placeholder: fallback });
}

/**
 * The words of an `inlineTextarea` with the line breaks typed into them kept. A browser shows a newline in text as a space, while the
 * editor shows it as a break, so a break typed on the page would vanish on the public one. Wrapped only when there is something to
 * keep (the editor's element, or a string with a break in it), so the markup of every page without a break stays as it was.
 */
export function withLineBreaks(value: ReactNode): ReactNode {
  const wrap = () => createElement("span", { className: "whitespace-pre-line" }, value);
  if (typeof value === "string") return value.includes("\n") ? wrap() : value;
  return isValidElement(value) ? wrap() : value;
}
