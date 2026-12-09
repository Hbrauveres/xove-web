import { expect, it } from "vitest";
import { initials } from "./initials.util";

it("takes the first and last words' first letters, in capitals", () => {
  expect(initials("henrique de souza brauveres")).toBe("HB");
});

it("takes one letter from a one-word name, and none from an empty one", () => {
  expect(initials("  Marina ")).toBe("M");
  expect(initials("")).toBe("");
});
