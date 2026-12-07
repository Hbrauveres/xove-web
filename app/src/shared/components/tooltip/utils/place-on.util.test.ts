import { afterEach, expect, it, vi } from "vitest";
import { placeOn } from "./place-on.util";

afterEach(() => vi.restoreAllMocks());

const at = (rect: DOMRect) => {
  const el = document.createElement("span");
  document.body.append(el);
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue(rect);
  return el;
};

it("sits above its control, at the usual distance, without a name", () => {
  const tip = document.createElement("span");
  placeOn(tip, at(new DOMRect(100, 100, 40, 40)), null);
  expect([tip.style.left, tip.style.top, tip.dataset.at]).toEqual(["120px", "90px", "above"]);
});

it("sits close above a cut name, centred on it", () => {
  const tip = document.createElement("span");
  placeOn(tip, at(new DOMRect(0, 90, 400, 48)), at(new DOMRect(60, 100, 160, 20)));
  expect([tip.style.left, tip.style.top]).toEqual(["140px", "92px"]);
});

it("beside a list, keeps clear of the whole option", () => {
  const tip = document.createElement("span");
  placeOn(tip, at(new DOMRect(100, 400, 250, 30)), at(new DOMRect(112, 405, 200, 20)), "beside");
  expect([tip.style.left, tip.style.top, tip.dataset.at]).toEqual(["360px", "415px", "right"]);
});

it("forgets a name no longer on the page", () => {
  const tip = document.createElement("span");
  const name = at(new DOMRect(60, 100, 160, 20));
  name.remove();
  placeOn(tip, at(new DOMRect(100, 100, 40, 40)), name);
  expect(tip.style.top).toBe("90px");
});
