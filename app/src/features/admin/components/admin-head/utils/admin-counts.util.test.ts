import { expect, it } from "vitest";
import { adminCounts } from "./admin-counts.util";

it("says how many are waiting and how many are in, one member in the singular", () => {
  expect(adminCounts(1, 1)).toBe("1 waiting · 1 member");
  expect(adminCounts(0, 3)).toBe("0 waiting · 3 members");
});
