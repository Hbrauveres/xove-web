import { describe, expect, it } from "vitest";
import { offeredPresets } from "./offered-presets.util";

describe("offeredPresets", () => {
  it("offers 1080p and 720p for a screen and 720p for a camera when the setting says nothing", () => {
    expect(offeredPresets("screen")).toEqual([
      { id: "1080p", width: 1920, height: 1080, fps: 30, maxBitrate: 12_000_000 },
      { id: "720p", width: 1280, height: 720, fps: 30, maxBitrate: 3_500_000 },
    ]);
    expect(offeredPresets("camera").map((p) => p.id)).toEqual(["720p"]);
  });
});
