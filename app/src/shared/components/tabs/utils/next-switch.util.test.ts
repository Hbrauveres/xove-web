import { describe, expect, it } from "vitest";
import { nextSwitch } from "./next-switch.util";

describe("where a switch goes when a tab is chosen", () => {
  it("goes straight to it with no motion", () => {
    expect(nextSwitch({ shown: "a", phase: "glide" }, "b", false)).toEqual({ shown: "b", phase: "idle" });
  });

  it("fades out first, keeping what's on screen, from wherever it is", () => {
    expect(nextSwitch({ shown: "a", phase: "idle" }, "b", true)).toEqual({ shown: "a", phase: "out" });
    expect(nextSwitch({ shown: "b", phase: "glide" }, "a", true)).toEqual({ shown: "b", phase: "out" });
  });

  it("fades back in when the tab on screen is chosen again mid-switch", () => {
    expect(nextSwitch({ shown: "a", phase: "out" }, "a", true)).toEqual({ shown: "a", phase: "in" });
  });
});
