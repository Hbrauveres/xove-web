import { afterEach, expect, it, vi } from "vitest";
import { textBox } from "./text-box.util";

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(Range.prototype, "getClientRects");
});

const name = () => {
  const el = document.createElement("span");
  el.textContent = "Maria Eduarda Albuquerque Santos";
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue(new DOMRect(60, 100, 160, 30));
  return el;
};

/** The letters, measured as a browser would. */
const lettersAt = (...rects: DOMRect[]) =>
  Object.defineProperty(Range.prototype, "getClientRects", { configurable: true, value: () => rects });

it("is the box across, and the letters' own height: no line spacing above them", () => {
  lettersAt(new DOMRect(60, 106, 400, 18));
  expect(textBox(name())).toEqual(new DOMRect(60, 106, 160, 18));
});

it("is the box when the letters can't be measured", () => {
  lettersAt();
  expect(textBox(name())).toEqual(new DOMRect(60, 100, 160, 30));
  Reflect.deleteProperty(Range.prototype, "getClientRects");
  expect(textBox(name())).toEqual(new DOMRect(60, 100, 160, 30));
});
