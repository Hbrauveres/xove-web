import { describe, expect, it } from "vitest";
import type { RemoteMedia } from "@services/livekit-service";
import type { StreamsState } from "@services/xove-api-service";
import { aTrack } from "@testing/factories/remote-media.factory";
import { endedNow, sentVideos, withoutEnded } from "./ended-streams.util";

const video = { video: aTrack(), setQuality: () => {} };
const media = (kinds: Partial<RemoteMedia>) =>
  ({
    hasSound: false,
    hasVoice: false,
    speaking: false,
    setSoundOn: () => {},
    setVoiceOn: () => {},
    ...kinds,
  }) as RemoteMedia;
const listing = (...streams: [number, "screen" | "camera"][]) =>
  ({ streams: streams.map(([n, kind]) => ({ code: `P000000${n}`, kind })) }) as unknown as StreamsState;

describe("streams that ended, as the video room saw it", () => {
  it("lists what others send now", () => {
    expect(sentVideos({ P0000002: media({ screen: video, camera: video }), P0000003: media({}) })).toEqual(
      new Set(["P0000002:screen", "P0000002:camera"]),
    );
  });

  it("ends what was sent and isn't any more, until it's sent again", () => {
    const ended = endedNow(new Set(), new Set(["P0000002:screen", "P0000003:camera"]), new Set(["P0000003:camera"]));
    expect(ended).toEqual(new Set(["P0000002:screen"]));
    expect(endedNow(ended, new Set(), new Set(["P0000002:screen"]))).toEqual(new Set());
  });

  it("leaves an ended stream out of the API's answer while it still lists it, and forgets it after", () => {
    const ended = new Set(["P0000002:screen"]);
    const first = withoutEnded(listing([2, "screen"], [3, "screen"]), ended);
    expect(first.answer.streams.map((s) => s.code)).toEqual(["P0000003"]);
    expect(first.ended).toEqual(ended);
    expect(withoutEnded(listing([3, "screen"]), ended).ended).toEqual(new Set());
  });
});
