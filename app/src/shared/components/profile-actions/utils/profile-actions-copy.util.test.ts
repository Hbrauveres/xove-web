import { expect, it } from "vitest";
import { codeCopied } from "./profile-actions-copy.util";

it("says whose code was copied, written as people read it", () => {
  expect(codeCopied("Marina", "K7Q4M2XP", false)).toBe("Copied Marina's code K7Q4-M2XP");
  expect(codeCopied("Veres", "K7Q4M2XP", true)).toBe("Copied your code K7Q4-M2XP");
});
