import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { configFile, VERSION } from "./config-file.ts";

const oldest = (said?: string) => JSON.parse(configFile({ XOVE_DESKTOP_MIN_VERSION: said })).desktopMinVersion;

describe("the config file", () => {
  it("names the oldest desktop version allowed", () => {
    for (const version of ["0.0.0", "1.4.0", "10.20.30"]) expect(oldest(version)).toBe(version);
  });

  it("allows every version when the setting is missing or empty", () => {
    expect(oldest()).toBe("");
    expect(oldest("")).toBe("");
  });

  it("allows every version when the setting isn't a version", () => {
    for (const wrong of ["1.4", "1.4.0.1", "v1.4.0", "1.4.0-beta", "01.4.0", " 1.4.0", "1.4.0\n", '1.4.0"', "latest"])
      expect(oldest(wrong), JSON.stringify(wrong)).toBe("");
  });

  it("says the other settings as they are", () => {
    const said = configFile({
      XOVE_STREAM_PLACES: "4",
      XOVE_SCREEN_QUALITIES: "720p:4",
      XOVE_CAMERA_QUALITIES: "480p:2",
    });
    expect(JSON.parse(said)).toEqual({
      streamPlaces: 4,
      screenQualities: "720p:4",
      cameraQualities: "480p:2",
      desktopMinVersion: "",
    });
    expect(JSON.parse(configFile({}))).toMatchObject({ streamPlaces: null, screenQualities: "", cameraQualities: "" });
  });

  it("knows a version as the container's file does", () => {
    const served = readFileSync("config/config.json", "utf8");
    expect(served).toContain(`{{env "XOVE_DESKTOP_MIN_VERSION" | regexFind "${VERSION.source}" | toJson}}`);
  });
});
