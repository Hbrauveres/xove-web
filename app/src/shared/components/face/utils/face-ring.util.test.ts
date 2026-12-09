import { describe, expect, it } from "vitest";
import { faceRing } from "./face-ring.util";

describe("a room face's ring", () => {
  it("is none while the person is neither live nor heard talking", () => {
    expect(faceRing(false, "outside", false)).toEqual({
      look: null,
      "data-ring": undefined,
      "data-talking": undefined,
    });
  });

  it("is the talking ring while the person is heard, live or not", () => {
    expect(faceRing(false, "outside", true)).toEqual({ look: "onAir", "data-ring": "outside", "data-talking": true });
    expect(faceRing(false, "inside", true)).toEqual({
      look: "onAirInside",
      "data-ring": "inside",
      "data-talking": true,
    });
  });

  it("is live around the face or inside its edge, and talking only when said", () => {
    expect(faceRing(true, "outside", false)).toEqual({
      look: "onAir",
      "data-ring": "outside",
      "data-talking": undefined,
    });
    expect(faceRing(true, "inside", true)).toEqual({
      look: "onAirInside",
      "data-ring": "inside",
      "data-talking": true,
    });
  });
});
