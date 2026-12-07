import { expect, it } from "vitest";
import { cutText } from "./text-cut.util";

/** An element whose text needs `needs` px and has `has`. */
const box = (has: number, needs: number) => {
  const el = document.createElement("span");
  Object.defineProperty(el, "clientWidth", { value: has });
  Object.defineProperty(el, "scrollWidth", { value: needs });
  return el;
};

it("finds the text that has less room than it needs: the control's own, or one in it", () => {
  const button = box(200, 200);
  expect(cutText(button)).toBeNull();
  button.append(box(160, 160));
  expect(cutText(button)).toBeNull();
  const name = button.appendChild(box(160, 231));
  expect(cutText(button)).toBe(name);
  expect(cutText(null)).toBeNull();
});

it("is the innermost text when a box and the text in it are both cut: the name in its chip", () => {
  const chip = box(160, 240);
  const name = chip.appendChild(box(120, 200));
  expect(cutText(chip)).toBe(name);
});

it("skips a text kept only for screen readers, squeezed to a pixel: it isn't shown, so it isn't cut", () => {
  const chip = box(160, 160);
  chip.append(box(1, 86));
  expect(cutText(chip)).toBeNull();
});

it("isn't cut by a pixel's rounding: a text sized to itself reads a pixel wider than its box", () => {
  expect(cutText(box(87, 88))).toBeNull();
  const cut = box(87, 89);
  expect(cutText(cut)).toBe(cut);
});

it("counts only what `only` picks, when told: a row's own name, not the line under it", () => {
  const row = box(300, 300);
  const name = row.appendChild(box(160, 160));
  name.dataset.name = "";
  row.append(box(160, 231));
  expect(cutText(row, "[data-name]")).toBeNull();
  const inner = name.appendChild(box(100, 140));
  expect(cutText(row, "[data-name]")).toBeNull();
  expect(cutText(row, "[data-name], [data-name] *")).toBe(inner);
});
