/**
 * Whether `el`'s text, or some text in it, is cut: it has less room than the text needs. By more than
 * a pixel: the browser rounds the text's width up and the box's down, so a text sized to itself
 * (a name in its own inline box) reads a pixel wider than its box. With `only` (a selector), only
 * what it picks counts.
 */
export function textCut(el: Element | null, only?: string): boolean {
  if (!el) return false;
  const texts = only ? el.querySelectorAll(only) : [el, ...el.querySelectorAll("*")];
  return [...texts].some((e) => e.scrollWidth - e.clientWidth > 1);
}
