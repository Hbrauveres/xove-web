import { describe, expect, it, vi } from "vitest";
import { withGraphicsCard } from "../../testing/factories/graphics-card.factory";
import { connectedAdapter } from "../../testing/factories/video-room.factory";
import { FakeLocalScreenTrack, lastRoom } from "../../testing/fakes/livekit.fake";
import { RoomEvent } from "../../testing/fakes/livekit-enums.fake";
import type { StreamSettings } from "../xove-api-service";

const at60 = (): StreamSettings => ({ quality: "1080p", mode: "smooth", fps: 60 });
const at30 = (): StreamSettings => ({ quality: "1080p", mode: "smooth" });

/** My screen captured and sent with these settings. */
async function share(settings: StreamSettings) {
  const adapter = await connectedAdapter();
  const capture = await adapter.capture("screen", settings.mode, null, settings.fps);
  if (capture) await adapter.publishCapture(capture, settings);
  const local = lastRoom().localParticipant;
  const sent = () =>
    local.screens.map((s) => {
      const { name, videoCodec } = s.options as { name?: string; videoCodec: string };
      return name ? `${videoCodec} ${name}` : videoCodec;
    });
  return { adapter, local, sent };
}

describe("sending a screen at 60", () => {
  it("goes through the card as two tracks, the small one scaled to 720p", async () => {
    withGraphicsCard();
    const { local, sent } = await share(at60());
    expect(sent()).toEqual(["h264 screen", "h264 screen-low"]);
    const low = local.screens[1]!.track as FakeLocalScreenTrack;
    expect(low.parameters.encodings[0]?.scaleResolutionDownBy).toBe(1.5);
  });

  it("is VP9 without a card, asking for 60", async () => {
    const { local, sent } = await share(at60());
    expect(sent()).toEqual(["vp9"]);
    expect(local.screens[0]?.options).toMatchObject({ screenShareEncoding: { maxFramerate: 60 } });
  });

  it("is VP9 at 30 even with a card", async () => {
    withGraphicsCard();
    expect((await share(at30())).sent()).toEqual(["vp9"]);
  });

  it("is VP9 when the sharer lowered the quality", async () => {
    withGraphicsCard();
    expect((await share({ ...at60(), quality: "720p" })).sent()).toEqual(["vp9"]);
  });

  it("is VP9 when the card's track can't be published", async () => {
    withGraphicsCard();
    const adapter = await connectedAdapter();
    const local = lastRoom().localParticipant;
    const publish = local.publishTrack.getMockImplementation()!;
    local.publishTrack.mockImplementationOnce(() => Promise.reject(new Error("no H.264 here")));
    local.publishTrack.mockImplementation(publish);
    const capture = await adapter.capture("screen", "smooth", null, 60);
    await adapter.publishCapture(capture!, at60());
    expect(local.screens.map((s) => (s.options as { videoCodec: string }).videoCodec)).toEqual(["vp9"]);
  });

  it("moves to VP9 beside the card's tracks, and drops them once the API took the new one", async () => {
    withGraphicsCard();
    const { adapter, sent } = await share(at60());
    const before = adapter.connectionOf("screen");

    const moved = await adapter.applySettings("screen", at30());

    expect(sent()).toEqual(["h264 screen", "h264 screen-low", "vp9"]);
    expect(moved?.connection.trackSid).not.toBe(before?.trackSid);
    await moved?.finish(true);
    expect(sent()).toEqual(["vp9"]);
    expect(adapter.connectionOf("screen")).toEqual(moved?.connection);
  });

  it("stays on the card's tracks when the API didn't take the new one", async () => {
    withGraphicsCard();
    const { adapter, sent } = await share(at60());
    const before = adapter.connectionOf("screen");
    const moved = await adapter.applySettings("screen", at30());
    await moved?.finish(false);
    expect(sent()).toEqual(["h264 screen", "h264 screen-low"]);
    expect(adapter.connectionOf("screen")).toEqual(before);
  });

  it("moves from VP9 to the card when 60 is chosen while live", async () => {
    withGraphicsCard();
    const { adapter, sent } = await share(at30());
    const moved = await adapter.applySettings("screen", at60());
    await moved?.finish(true);
    expect(sent()).toEqual(["h264 screen", "h264 screen-low"]);
  });

  it("stops both tracks", async () => {
    withGraphicsCard();
    const { adapter, sent } = await share(at60());
    await adapter.stop("screen");
    expect(sent()).toEqual([]);
  });

  it("says so when the card stops keeping up", async () => {
    withGraphicsCard();
    vi.useFakeTimers();
    const { adapter, local } = await share(at60());
    (local.screens[0]!.track as FakeLocalScreenTrack).stats = [
      { type: "media-source", kind: "video", framesPerSecond: 60 },
      { type: "outbound-rtp", kind: "video", framesPerSecond: 20 },
    ];
    await vi.advanceTimersByTimeAsync(6_000);
    expect(adapter.getState().cardGaveUp).toBe(1);
    expect(adapter.getState().error).toMatch(/graphics card/);
  });

  it("stops the screen's sound with the share", async () => {
    withGraphicsCard();
    const { adapter, local } = await share(at60());
    const sound = local.screenAudio!.track;
    await adapter.stop("screen");
    expect(local.screenAudio).toBeNull();
    expect(sound.stopped).toBe(true);
  });

  it("stays stopped when Stop is pressed while it's changing how it's sent", async () => {
    withGraphicsCard();
    const { adapter, local, sent } = await share(at60());
    const moving = adapter.applySettings("screen", at30());
    await adapter.stop("screen");

    expect(await moving).toBeUndefined();
    expect(sent()).toEqual([]);
    expect(local.lastPicked.flatMap((t) => [t, ...t.clones]).filter((t) => !t.stopped)).toEqual([]);
  });

  it("leaves no capture running when the card's small track can't be published", async () => {
    withGraphicsCard();
    const adapter = await connectedAdapter();
    const local = lastRoom().localParticipant;
    const publish = local.publishTrack.getMockImplementation()!;
    local.publishTrack
      .mockImplementationOnce(publish)
      .mockImplementationOnce(() => Promise.reject(new Error("no H.264 here")));
    const capture = await adapter.capture("screen", "smooth", null, 60);
    await adapter.publishCapture(capture!, at60());

    const clones = local.lastPicked[0]!.clones;
    expect(clones.map((t) => t.stopped)).toEqual([true]);
    expect(local.screens).toHaveLength(1);
  });

  it("scales the small track again after a reconnect, and for a new window", async () => {
    withGraphicsCard();
    const { adapter, local } = await share(at60());
    const low = local.screens[1]!.track as FakeLocalScreenTrack;
    low.parameters = { encodings: [{}] };

    lastRoom().emit(RoomEvent.Reconnected);
    await vi.waitFor(() => expect(low.parameters.encodings[0]?.scaleResolutionDownBy).toBe(1.5));

    local.nextSurface = "window";
    low.parameters = { encodings: [{}] };
    await adapter.changeScreen(at60());
    expect(low.parameters.encodings[0]?.scaleResolutionDownBy).toBe(1.5);
  });

  it("doesn't change how it's sent when another window is picked", async () => {
    const adapter = await connectedAdapter();
    const local = lastRoom().localParticipant;
    const capture = await adapter.capture("screen", "smooth", null, 60);
    await adapter.publishCapture(capture!, at60());
    withGraphicsCard();

    await adapter.changeScreen(at60());

    expect(local.screens).toHaveLength(1);
  });

  it("stops watching the card after the browser's own Stop sharing, and after leaving", async () => {
    withGraphicsCard();
    vi.useFakeTimers();
    await share(at60());
    lastRoom().browserStopsMyShare();
    await vi.advanceTimersByTimeAsync(2_000);
    expect(vi.getTimerCount()).toBe(0);

    const { adapter } = await share(at60());
    adapter.disconnect();
    expect(vi.getTimerCount()).toBe(0);
  });
});
