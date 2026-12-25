import { describe, expect, it } from "vitest";
import { readsAppConfig } from "../../../testing/factories/app-config.factory";
import { DEFAULT_VOICE } from "../../preferences-service";
import {
  cameraCaptureOptions,
  cardPublishOptions,
  cameraPublishOptions,
  capOf,
  micCaptureOptions,
  contentHintOf,
  screenPublishOptions,
} from "./publish-options.util";
import { CARD_HIGH, CARD_LOW } from "../constants/livekit.constants";
import type { StreamMode } from "../../xove-api-service";

const modes: StreamMode[] = ["smooth", "sharp"];

describe("share presets", () => {
  it.each(modes)("%s: has its content hint", (mode) => {
    expect(contentHintOf(mode)).toBe(mode === "smooth" ? "motion" : "detail");
  });

  it.each(modes)("%s: VP9 with a VP8 fallback, a 1080p copy and a 720p one", (mode) => {
    const publish = screenPublishOptions(mode);

    expect(publish.videoCodec).toBe("vp9");
    expect(publish.backupCodec).toEqual({ codec: "vp8" });
    // VP9 as real layers (one stream per quality), so viewers get exactly 1080p or 720p.
    expect(publish.simulcast).toBe(true);
    expect(publish.scalabilityMode).toBe("L1T1");
    expect(publish.screenShareEncoding).toEqual({ maxBitrate: 12_000_000, maxFramerate: 30 });
    expect(
      publish.screenShareSimulcastLayers?.map((l) => [l.height, l.encoding.maxBitrate, l.encoding.maxFramerate]),
    ).toEqual([[720, 3_500_000, 30]]);
    expect(publish.degradationPreference).toBe(mode === "smooth" ? "maintain-framerate" : "maintain-resolution");
  });

  it("follows the setting: its qualities and bitrates, and the layers counted from them", async () => {
    await readsAppConfig({ screenQualities: "1080p:9,720p:4,480p:2", cameraQualities: "720p:3,480p:1" });
    const screen = screenPublishOptions("smooth");
    expect(screen.screenShareEncoding?.maxBitrate).toBe(9_000_000);
    expect(screen.screenShareSimulcastLayers?.map((l) => l.height)).toEqual([720, 480]);
    expect([capOf("screen", "1080p"), capOf("screen", "720p"), capOf("screen", "480p")]).toEqual([2, 1, 0]);
    expect(cameraPublishOptions("smooth").videoSimulcastLayers?.map((l) => l.height)).toEqual([480]);
    expect([capOf("camera", "720p"), capOf("camera", "480p")]).toEqual([2, 0]);
  });

  it("caps at the nearest offered quality: the best sends every layer, the smaller only the low one", () => {
    expect([capOf("screen", "1080p"), capOf("screen", "720p"), capOf("screen", "480p")]).toEqual([2, 0, 0]);
  });
});

describe("a screen at 60", () => {
  it("asks every VP9 copy for 60", () => {
    const publish = screenPublishOptions("smooth", 60);
    expect(publish.screenShareEncoding?.maxFramerate).toBe(60);
    expect(publish.screenShareSimulcastLayers?.map((l) => l.encoding.maxFramerate)).toEqual([60]);
  });

  it("goes through the card as H.264, one named copy a track, keeping the size", () => {
    expect(cardPublishOptions("smooth", CARD_LOW)).toMatchObject({
      name: "screen-low",
      videoCodec: "h264",
      backupCodec: false,
      simulcast: false,
      screenShareEncoding: { maxBitrate: 3_500_000, maxFramerate: 60 },
      degradationPreference: "maintain-resolution",
    });
    expect(cardPublishOptions("smooth", CARD_HIGH).screenShareEncoding?.maxBitrate).toBe(12_000_000);
  });
});

describe("screen sound", () => {
  it("is sent in stereo at music quality, without silence skipping", () => {
    const publish = screenPublishOptions("sharp");
    expect(publish.audioPreset).toEqual({ maxBitrate: 128_000 });
    expect(publish.forceStereo).toBe(true);
    expect(publish.dtx).toBe(false);
  });
});

describe("camera presets", () => {
  it("asks the camera for 720p at 30 fps", () => {
    expect(cameraCaptureOptions().resolution).toEqual({ width: 1280, height: 720, frameRate: 30 });
    expect(cameraCaptureOptions().deviceId).toBeUndefined();
  });

  it("asks for the camera picked, falling back to another when it's gone", () => {
    // `ideal`, not `exact`: an unplugged camera doesn't stop the camera from starting.
    expect(cameraCaptureOptions("cam-2").deviceId).toEqual({ ideal: "cam-2" });
  });

  it.each(modes)("%s: VP9 with a VP8 fallback, one 720p copy and no others", (mode) => {
    const publish = cameraPublishOptions(mode);

    expect(publish.videoCodec).toBe("vp9");
    expect(publish.backupCodec).toEqual({ codec: "vp8" });
    // Copies asked for with none listed would bring LiveKit's own.
    expect(publish.simulcast).toBe(false);
    expect(publish.scalabilityMode).toBe("L1T3");
    expect(publish.videoEncoding).toEqual({ maxBitrate: 4_000_000, maxFramerate: 30 });
    expect(publish.videoSimulcastLayers).toEqual([]);
    expect(publish.degradationPreference).toBe(mode === "smooth" ? "maintain-framerate" : "maintain-resolution");
    expect(capOf("camera", "720p")).toBe(2);
  });
});

describe("the mic", () => {
  it("asks for the mic picked, with the browser's processing as chosen", () => {
    expect(micCaptureOptions({ ...DEFAULT_VOICE, micId: "mic-2", echoCancellation: false })).toEqual({
      deviceId: { ideal: "mic-2" },
      echoCancellation: false,
      noiseSuppression: true,
      autoGainControl: true,
      voiceIsolation: false,
    });
    expect(micCaptureOptions(DEFAULT_VOICE).deviceId).toBeUndefined();
  });
});
