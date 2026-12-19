import { isValidElement, type ReactNode } from "react";

/**
 * The HTML behind a rich text value, wherever Puck has put it: the stored string itself, or the `content` of the renderer
 * element Puck builds from it on the public page (wrapped in Suspense, hence the walk down through `children`).
 * Undefined when it is something else, such as a tiptap document or the editable element Puck builds while a page is being
 * edited (that one carries `value`, not `content`), which cannot be judged here and is treated as present.
 */
export function richtextHtml(node: ReactNode): string | undefined {
  if (typeof node === "string") return node;
  if (!isValidElement(node)) return undefined;
  const { content, children } = node.props as { content?: unknown; children?: ReactNode };
  return typeof content === "string" ? content : richtextHtml(children);
}

/**
 * No node, or one whose HTML has no text in it (an editor that was cleared leaves `<p></p>`). Puck turns an empty rich text field
 * into an empty element on the public page, so a block that should show nothing for no words has to ask this, not test for truthy.
 */
export function richtextIsBlank(node: ReactNode): boolean {
  if (node === null || node === undefined || node === false) return true;
  const html = richtextHtml(node);
  return html !== undefined && html.replace(/<[^>]*>|&nbsp;|&#160;|\s/g, "") === "";
}
