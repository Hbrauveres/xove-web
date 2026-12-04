import { expect, it } from "vitest";
import { codeCopied } from "./code-copied.util";

it("says whose code was copied, written out", () => {
  expect(codeCopied("Marina", "K7Q4M2XP", false)).toBe("Copied Marina's code K7Q4-M2XP");
  expect(codeCopied("Me", "K7Q4M2XP", true)).toBe("Copied your code K7Q4-M2XP");
});
