import { describe, expect, it } from "vitest";
import { parseAppConfig } from "./parse-app-config.util";

describe("parseAppConfig", () => {
  it("keeps stream places from 1 to 6", () => {
    expect(parseAppConfig({ streamPlaces: 1 })).toMatchObject({ streamPlaces: 1 });
    expect(parseAppConfig({ streamPlaces: 4 })).toMatchObject({ streamPlaces: 4 });
    expect(parseAppConfig({ streamPlaces: 6 })).toMatchObject({ streamPlaces: 6 });
  });

  it("leaves out stream places outside 1 to 6, not whole, or not a number", () => {
    for (const wrong of [0, 7, -1, 2.5, "4", null, undefined])
      expect(parseAppConfig({ streamPlaces: wrong })).toMatchObject({ streamPlaces: null });
  });

  it("says nothing for a file that isn't an object", () => {
    expect(parseAppConfig(null)).toMatchObject({ streamPlaces: null });
    expect(parseAppConfig("6")).toMatchObject({ streamPlaces: null });
  });

  it("reads the offered qualities, and leaves out a wrong list", () => {
    expect(parseAppConfig({ screenQualities: "720p:4", cameraQualities: "1080p:8" })).toMatchObject({
      screenQualities: [{ id: "720p", maxBitrate: 4_000_000 }],
      cameraQualities: null,
    });
  });
});
