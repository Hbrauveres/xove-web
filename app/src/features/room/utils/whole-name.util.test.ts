import { describe, expect, it } from "vitest";
import { wholeName } from "./whole-name.util";

describe("wholeName", () => {
  it("is the whole name, trimmed, its spaces kept as one", () => {
    expect(wholeName("  Maria Eduarda   Albuquerque Santos ")).toBe("Maria Eduarda Albuquerque Santos");
  });

  it("is Someone without a name", () => {
    expect(wholeName(null)).toBe("Someone");
    expect(wholeName("   ")).toBe("Someone");
  });

  it("says the place's own word without a name", () => {
    expect(wholeName(undefined, "member")).toBe("member");
  });
});
