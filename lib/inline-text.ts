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
