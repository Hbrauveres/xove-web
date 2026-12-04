import { describe, expect, it } from "vitest";
import { knownKeyOf, shouldReport, targetOf, wantedKeyOf } from "./watch-report.util";

describe("the watch report's rules", () => {
  it("says what's on my stage as a key, nothing as none, and nothing to say until the room knows", () => {
    expect(wantedKeyOf({ personId: "P0000042", kind: "camera" })).toBe("P0000042|camera");
    expect(wantedKeyOf(null)).toBe("none");
    expect(wantedKeyOf(undefined)).toBeUndefined();
  });

  it("reads what the API last knew of my stage, and nothing from an older API", () => {
    expect(knownKeyOf({ P0000007: { sharerId: "P0000042", kind: "screen" } }, "P0000007")).toBe("P0000042|screen");
    expect(knownKeyOf({}, "P0000007")).toBe("none");
    expect(knownKeyOf(null, "P0000007")).toBeUndefined();
  });

  it("reports only what the API doesn't know yet, and only from a page in the video room", () => {
    expect(shouldReport("P0000042|screen", "none", undefined, true)).toBe(true);
    expect(shouldReport("P0000042|screen", "P0000042|screen", undefined, true)).toBe(false);
    expect(shouldReport("P0000042|screen", "none", undefined, false)).toBe(false);
    expect(shouldReport(undefined, "none", undefined, true)).toBe(false);
  });

  it("reports again when the API lost what it was told (after a restart)", () => {
    expect(shouldReport("P0000042|screen", "none", "P0000042|screen", true)).toBe(true);
  });

  it("with an older API that lists no watches, reports a change once", () => {
    expect(shouldReport("P0000042|screen", undefined, undefined, true)).toBe(true);
    expect(shouldReport("P0000042|screen", undefined, "P0000042|screen", true)).toBe(false);
  });

  it("turns a key back into the report", () => {
    expect(targetOf("P0000042|camera")).toEqual({ sharerCode: "P0000042", kind: "camera" });
    expect(targetOf("none")).toBeNull();
  });
});
