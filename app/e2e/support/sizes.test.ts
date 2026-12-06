import { describe, expect, it } from "vitest";
import { PHONE, PHONE_TAG, SIZES } from "./sizes.ts";

describe("the phone's tag", () => {
  it("is picked by the pattern the config runs the phone's cases with", () => {
    expect(PHONE.test(`F-phone-notice.1 a phone gets the notice ${PHONE_TAG}`)).toBe(true);
    expect(PHONE.test("F-stage.1 a desktop case")).toBe(false);
  });
});

describe("the sizes", () => {
  it("are the two desktops and the phone, the monitor on its side checked by hand", () => {
    expect(SIZES.map((s) => `${s.name} ${s.width}×${s.height}`)).toEqual([
      "desktop-720 1280×720",
      "desktop-1080 1920×1080",
      "galaxy-s23-ultra 384×824",
    ]);
  });
});
