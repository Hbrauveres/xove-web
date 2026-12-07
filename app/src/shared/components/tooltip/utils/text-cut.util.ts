/**
 * The text in `el` that is cut, `el` itself or something in it: it has less room than its text needs.
 * The tooltip sits on it: the innermost, when a box and the text in it are both cut (a chip and its
 * name). By more than a pixel: the browser rounds the text's width up and the box's
 * down, so a text sized to itself (a name in its own inline box) reads a pixel wider than its box.
 * A text kept only for screen readers, squeezed to a pixel, isn't shown, so isn't cut. With `only` (a
 * selector), only what it picks counts. None cut: null.
 */
export function cutText(el: Element | null, only?: string): Element | null {
  if (!el) return null;
  const texts = only ? [...el.querySelectorAll(only)] : [el, ...el.querySelectorAll("*")];
  return texts.findLast((e) => e.clientWidth > 1 && e.scrollWidth - e.clientWidth > 1) ?? null;
}
