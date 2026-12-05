/** Whether a point, in the page's pixels, is inside a box: its edges count as inside. */
export function pointInside(box: DOMRect, x: number, y: number): boolean {
  return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
}
