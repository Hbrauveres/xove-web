import { expect, it } from "vitest";
import { THUMB_CLEAR_BOX, THUMB_CLEAR_PAGE } from "../constants/scroll-thumb.constants";
import { thumbClear } from "./thumb-clear.util";

it("clears a box's rounded corner, or the window's edge", () => {
  expect(thumbClear(false)).toBe(THUMB_CLEAR_BOX);
  expect(thumbClear(true)).toBe(THUMB_CLEAR_PAGE);
});

it("clears more as the room grows, as the corner and the edge's gap do", () => {
  expect(thumbClear(false, 2)).toBe(2 * THUMB_CLEAR_BOX);
});
