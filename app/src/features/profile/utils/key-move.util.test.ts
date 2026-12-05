import { expect, it } from "vitest";
import { KEY_STEP, KEY_STEP_BIG } from "../constants/crop.constants";
import { keyMove } from "./key-move.util";

it("moves by a step for an arrow, ten for Shift and an arrow, nothing for other keys", () => {
  expect(keyMove("ArrowLeft", false)).toEqual({ x: -KEY_STEP, y: 0 });
  expect(keyMove("ArrowDown", true)).toEqual({ x: 0, y: KEY_STEP_BIG });
  expect(keyMove("Enter", false)).toBeNull();
});
