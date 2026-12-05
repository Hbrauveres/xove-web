import { expect, it } from "vitest";
import { dotStyle } from "./dot-style.util";

it("gives the stylesheet the dot's place, in hundredths of the cover, and its colour", () => {
  expect(dotStyle({ x: 12.5, y: 80 }, "#7b3fd6")).toEqual({ "--x": "12.5%", "--y": "80%", background: "#7b3fd6" });
});
