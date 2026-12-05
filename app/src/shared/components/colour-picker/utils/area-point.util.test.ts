import { expect, it } from "vitest";
import { pointIn } from "./area-point.util";

it("reads where the pointer falls on an area, from 0 to 1, kept inside past its edges", () => {
  const box = { left: 100, top: 50, width: 200, height: 100 };
  expect(pointIn(box, 150, 75)).toEqual({ x: 0.25, y: 0.25 });
  expect(pointIn(box, 900, -40)).toEqual({ x: 1, y: 0 });
});
