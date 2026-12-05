import { expect, it } from "vitest";
import { changesLeftText } from "./changes-left.util";

it("says how many changes are left, one in the singular", () => {
  expect(changesLeftText(2)).toBe("Anyone can use any name. 2 changes left (3 every 30 minutes).");
  expect(changesLeftText(1)).toBe("Anyone can use any name. 1 change left (3 every 30 minutes).");
});
