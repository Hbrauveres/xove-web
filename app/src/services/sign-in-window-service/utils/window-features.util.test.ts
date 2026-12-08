import { describe, expect, it } from "vitest";
import { answerFrom, isNewBlank, windowFeatures } from "./window-features.util";

describe("windowFeatures", () => {
  it("centres a 500 × 600 popup over the browser window", () => {
    expect(windowFeatures({ left: 100, top: 50, width: 1920, height: 1080 })).toBe(
      "popup,width=500,height=600,left=810,top=290",
    );
  });

  it("never places it off the screen's top or left", () => {
    expect(windowFeatures({ left: 0, top: 0, width: 300, height: 300 })).toBe(
      "popup,width=500,height=600,left=0,top=0",
    );
  });
});

describe("answerFrom", () => {
  it("reads done, and a failure with its code", () => {
    expect(answerFrom({ kind: "done" })).toEqual({ kind: "done" });
    expect(answerFrom({ kind: "failed", error: "login-failed" })).toEqual({ kind: "failed", error: "login-failed" });
  });

  it("ignores anything else on the channel", () => {
    expect(answerFrom("done")).toBeNull();
    expect(answerFrom(null)).toBeNull();
    expect(answerFrom({ kind: "failed" })).toBeNull();
    expect(answerFrom({ kind: "other" })).toBeNull();
  });
});

describe("isNewBlank", () => {
  it("tells a new blank window of ours from Google's, which it can't read", () => {
    expect(isNewBlank({ location: { href: "about:blank" } } as unknown as Window)).toBe(true);
    const google = {
      get location(): never {
        throw new DOMException("cross-origin", "SecurityError");
      },
    };
    expect(isNewBlank(google as unknown as Window)).toBe(false);
  });
});
