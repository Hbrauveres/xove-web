import { expect, it } from "vitest";
import { writtenCode } from "./code-format.util";

it("writes a code in capitals, in two halves", () => {
  expect(writtenCode("k7q4m2xp")).toBe("K7Q4-M2XP");
});
