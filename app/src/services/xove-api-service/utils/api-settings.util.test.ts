import { describe, expect, it } from "vitest";
import { apiSettings } from "./api-settings.util";

describe("what the API is told of a stream's settings", () => {
  it("is its quality and mode, not the frame rate", () => {
    expect(apiSettings({ quality: "1080p", mode: "smooth", fps: 60 })).toEqual({ quality: "1080p", mode: "smooth" });
  });
});
