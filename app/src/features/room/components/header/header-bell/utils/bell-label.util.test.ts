import { describe, expect, it } from "vitest";
import { bellLabel } from "./bell-label.util";

describe("the bell's name", () => {
  it("says what happened and when", () => {
    expect(bellLabel(false, { text: "Ana joined", ago: "now" }, 0)).toBe("Activity: Ana joined, now");
    expect(bellLabel(false, { text: "Ana joined", ago: "4 min" }, 0)).toBe("Activity: Ana joined, 4 min");
  });

  it("adds how many are new", () => {
    expect(bellLabel(false, { text: "Ana joined", ago: "now" }, 2)).toBe("Activity: Ana joined, now, 2 new");
  });

  it("says when nothing happened yet, or the connection dropped", () => {
    expect(bellLabel(false, null, 0)).toBe("Activity: nothing new yet");
    expect(bellLabel(true, { text: "Ana joined", ago: "now" }, 2)).toBe("Connection dropped. Reconnecting");
  });
});
