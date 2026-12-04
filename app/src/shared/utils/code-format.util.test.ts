import { expect, it } from "vitest";
import { codeIn, writtenCode } from "./code-format.util";

it("writes a code in capitals, in two halves", () => {
  expect(writtenCode("k7q4m2xp")).toBe("K7Q4-M2XP");
});

it("reads a typed code as the API keeps it", () => {
  expect(codeIn(" k7q4-m2xp ")).toBe("K7Q4M2XP");
});
