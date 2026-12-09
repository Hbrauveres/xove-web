import { describe, expect, it } from "vitest";
import { rem } from "./rem.util";

describe("rem", () => {
  it("writes a size at 1× in rem, 16 px to the rem", () => {
    expect(rem(16)).toBe("1rem");
    expect(rem(36)).toBe("2.25rem");
    expect(rem(52)).toBe("3.25rem");
    expect(rem(0)).toBe("0rem");
  });
});
