/**
 * Where a text's letters are: across, its box (what shows of a cut text); up and down, its letters'
 * own height, without the line's spacing above and below them, so what sits on it sits close.
 */
export function textBox(el: Element): DOMRect {
  const box = el.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(el);
  // A page without layout (a test's) can't measure them.
  const letters = "getClientRects" in range ? range.getClientRects()[0] : undefined;
  if (!letters?.height) return box;
  return new DOMRect(box.left, letters.top, box.width, letters.height);
}
