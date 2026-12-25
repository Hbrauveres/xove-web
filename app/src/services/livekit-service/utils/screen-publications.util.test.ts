import type { RemoteParticipant } from "livekit-client";
import { describe, expect, it } from "vitest";
import { Room } from "../../../testing/fakes/livekit.fake";
import { cardTracksOf } from "./screen-publications.util";

describe("someone's card tracks", () => {
  it("are the two named screen tracks", () => {
    const { p, high, low } = new Room().publishCardScreen("P0000002");
    const tracks = cardTracksOf(p as unknown as RemoteParticipant);
    expect([tracks?.high.track, tracks?.low.track]).toEqual([high, low]);
  });

  it("are nothing for a screen sent as one track", () => {
    const room = new Room();
    room.publishScreen("P0000002");
    expect(cardTracksOf(room.remoteParticipants.get("P0000002") as unknown as RemoteParticipant)).toBeNull();
  });
});
