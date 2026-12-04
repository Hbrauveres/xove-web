import { expect, it } from "vitest";
import { joinedLine } from "./joined-line.util";

it("says the month and year someone joined", () => {
  expect(joinedLine("2024-01-15")).toBe("Joined Jan 2024");
  expect(joinedLine("2026-12-04")).toBe("Joined Dec 2026");
});

it("says nothing when the day isn't known (an older API) or is broken", () => {
  expect(joinedLine(undefined)).toBeNull();
  expect(joinedLine("2026-13-01")).toBeNull();
  expect(joinedLine("yesterday")).toBeNull();
});
