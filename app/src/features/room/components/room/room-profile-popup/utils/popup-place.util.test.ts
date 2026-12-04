import { expect, it } from "vitest";
import { popupPlace } from "./popup-place.util";

const window = { width: 1280, height: 720 };
const size = { width: 340, height: 300 };

it("goes to the left of a row in a panel at the right", () => {
  const anchor = { left: 900, right: 1240, top: 120, bottom: 160 };

  expect(popupPlace({ anchor, side: "beside", ...size, window })).toEqual({ left: 552, top: 120 });
});

it("goes to the right of a row with no room at its left", () => {
  const anchor = { left: 100, right: 300, top: 120, bottom: 160 };

  expect(popupPlace({ anchor, side: "beside", ...size, window }).left).toBe(308);
});

it("goes under a name, or over it near the window's bottom, always inside the window", () => {
  expect(
    popupPlace({ anchor: { left: 40, right: 140, top: 100, bottom: 130 }, side: "below", ...size, window }),
  ).toEqual({
    left: 40,
    top: 138,
  });
  expect(
    popupPlace({ anchor: { left: 1200, right: 1260, top: 600, bottom: 630 }, side: "below", ...size, window }),
  ).toEqual({
    left: 928,
    top: 292,
  });
});

it("goes over the stage's info row, its left edge lined up, or under it with no room above", () => {
  const row = { left: 24, right: 1256, top: 560, bottom: 640 };

  expect(popupPlace({ anchor: row, side: "above", ...size, window })).toEqual({ left: 24, top: 252 });
  expect(popupPlace({ anchor: { ...row, top: 100, bottom: 180 }, side: "above", ...size, window })).toEqual({
    left: 24,
    top: 188,
  });
});
