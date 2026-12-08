import { expect, it } from "vitest";
import { barState, pageName, sameBarState } from "./bar-state.util";

it("the bar is slim once the page has scrolled at all, floating at the top", () => {
  expect(barState(0, 400, 72, true).scrolled).toBe(false);
  expect(barState(1, 400, 72, true).scrolled).toBe(true);
});

it("shows the name once the name's bottom is above the bar's, the screen's title before", () => {
  expect(barState(200, 73, 72, true).named).toBe(false);
  expect(barState(200, 71, 72, true).named).toBe(true);
});

it("never swaps on a screen without a name to swap to, or without a name on the page", () => {
  expect(barState(900, -400, 72, false).named).toBe(false);
  expect(barState(900, null, 72, true).named).toBe(false);
});

it("finds the page's name: its first-level heading", () => {
  const box = document.createElement("div");
  box.innerHTML = "<h2>Comments</h2><h1>Marina</h1>";
  expect(pageName(box)?.textContent).toBe("Marina");
});

it("tells equal states from different ones", () => {
  expect(sameBarState({ scrolled: true, named: false }, { scrolled: true, named: false })).toBe(true);
  expect(sameBarState({ scrolled: true, named: false }, { scrolled: true, named: true })).toBe(false);
});
