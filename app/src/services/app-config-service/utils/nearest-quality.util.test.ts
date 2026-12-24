import { describe, expect, it } from "vitest";
import { nearestQuality } from "./nearest-quality.util";

const offered = [
  { id: "1080p", maxBitrate: 12 },
  { id: "720p", maxBitrate: 3 },
] as const;

describe("nearestQuality", () => {
  it("keeps one that's offered", () => {
    expect(nearestQuality("1080p", offered)).toBe("1080p");
  });

  it("moves one that isn't to the closest", () => {
    expect(nearestQuality("480p", offered)).toBe("720p");
    expect(nearestQuality("1080p", [{ id: "720p", maxBitrate: 4 }])).toBe("720p");
  });
});
