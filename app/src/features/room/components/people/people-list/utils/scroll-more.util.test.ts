import { describe, expect, it } from "vitest";
import { scrollMore } from "./scroll-more.util";

describe("which edges of the list have more", () => {
  it("says none when everything fits", () => {
    expect(scrollMore({ scrollTop: 0, scrollHeight: 300, clientHeight: 300 })).toBe("none");
  });

  it("says bottom at the top, both in the middle, top at the end", () => {
    expect(scrollMore({ scrollTop: 0, scrollHeight: 900, clientHeight: 300 })).toBe("bottom");
    expect(scrollMore({ scrollTop: 200, scrollHeight: 900, clientHeight: 300 })).toBe("both");
    expect(scrollMore({ scrollTop: 600, scrollHeight: 900, clientHeight: 300 })).toBe("top");
  });

  it("takes a fraction of a pixel short of the end as the end", () => {
    expect(scrollMore({ scrollTop: 599.5, scrollHeight: 900, clientHeight: 300 })).toBe("top");
  });
});
