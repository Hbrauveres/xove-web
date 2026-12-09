import { expect, it } from "vitest";
import { rollProps } from "./roll-props.util";

it("rolls a panel by its height, and one grown from its corner by its width too", () => {
  expect(rollProps("down", false, undefined)).toEqual({
    style: { gridTemplateRows: "0fr", width: undefined },
    "data-rolled": "up",
    "data-grow": "down",
  });
  expect(rollProps("corner", true, 400)).toEqual({
    style: { gridTemplateRows: "1fr", gridTemplateColumns: "1fr", width: "25rem" },
    "data-rolled": "out",
    "data-grow": "corner",
  });
});
