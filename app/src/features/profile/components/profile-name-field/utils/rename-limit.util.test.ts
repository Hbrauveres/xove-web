import { expect, it } from "vitest";
import { renameLimitText } from "./rename-limit.util";

it("says when the next change is allowed, at the person's own time", () => {
  const at = new Date(2026, 11, 3, 14, 52);
  const shown = at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  expect(renameLimitText(at.toISOString())).toBe(
    `You've changed your name 3 times in 30 minutes. Next change at ${shown}.`,
  );
});
