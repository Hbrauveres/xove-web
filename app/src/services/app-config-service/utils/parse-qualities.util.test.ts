import { describe, expect, it } from "vitest";
import { parseQualities } from "./parse-qualities.util";

describe("parseQualities", () => {
  it("reads each quality and its Mbit/s, best first", () => {
    expect(parseQualities("720p:3.5,1080p:12", 1080)).toEqual([
      { id: "1080p", maxBitrate: 12_000_000 },
      { id: "720p", maxBitrate: 3_500_000 },
    ]);
  });

  it("refuses anything else whole", () => {
    for (const wrong of [
      "",
      "4k:20",
      "720p",
      "720p:0",
      "720p:x",
      "720p: 4",
      "720p:4.",
      "720p:.5",
      "720p:1e1",
      "720p:4,720p:2",
      "720p:4:1",
      6,
      null,
    ])
      expect(parseQualities(wrong, 1080), String(wrong)).toBeNull();
  });

  it("refuses a quality over the kind's height", () => {
    expect(parseQualities("1080p:8", 720)).toBeNull();
  });
});
