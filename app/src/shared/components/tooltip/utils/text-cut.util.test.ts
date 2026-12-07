import { expect, it } from "vitest";
import { textCut } from "./text-cut.util";

/** An element whose text needs `needs` px and has `has`. */
const box = (has: number, needs: number) => {
  const el = document.createElement("span");
  Object.defineProperty(el, "clientWidth", { value: has });
  Object.defineProperty(el, "scrollWidth", { value: needs });
  return el;
};

it("is cut when it, or something in it, has less room than its text needs", () => {
  const button = box(200, 200);
  expect(textCut(button)).toBe(false);
  button.append(box(160, 160));
  expect(textCut(button)).toBe(false);
  button.append(box(160, 231));
  expect(textCut(button)).toBe(true);
  expect(textCut(null)).toBe(false);
});

it("isn't cut by a pixel's rounding: a text sized to itself reads a pixel wider than its box", () => {
  expect(textCut(box(87, 88))).toBe(false);
  expect(textCut(box(87, 89))).toBe(true);
});

it("counts only what `only` picks, when told: a row's own name, not the line under it", () => {
  const row = box(300, 300);
  const name = row.appendChild(box(160, 160));
  name.dataset.name = "";
  row.append(box(160, 231));
  expect(textCut(row, "[data-name]")).toBe(false);
  name.append(box(100, 140));
  expect(textCut(row, "[data-name]")).toBe(false);
  expect(textCut(row, "[data-name], [data-name] *")).toBe(true);
});
