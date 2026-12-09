import { describe, expect, it } from "vitest";
import { firstName } from "./is-this-you.util";

describe("Is this you?'s parts", () => {
  it("takes the first word of a whole name", () => {
    expect(firstName("Henrique Brauveres")).toBe("Henrique");
    expect(firstName("  Marina  ")).toBe("Marina");
  });
});
