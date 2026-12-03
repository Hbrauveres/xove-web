import { describe, expect, it } from "vitest";
import { samePeople } from "./same-people.util";

describe("samePeople", () => {
  it("is true only for the same ids in the same order", () => {
    expect(samePeople(["P0000001", "P0000002"], ["P0000001", "P0000002"])).toBe(true);
    expect(samePeople(["P0000001", "P0000002"], ["P0000002", "P0000001"])).toBe(false);
    expect(samePeople(["P0000001"], ["P0000001", "P0000002"])).toBe(false);
  });
});
