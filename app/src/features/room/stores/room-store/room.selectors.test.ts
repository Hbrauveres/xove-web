import { describe, expect, it } from "vitest";
import { START } from "../../../../services/livekit-service";
import type { VideoRoomState } from "../../../../services/livekit-service";
import { aLiveStream, anAnswer } from "../../../../testing/factories/streams-state.factory";
import { aTrack, someMedia } from "../../../../testing/factories/remote-media.factory";
import { hueOf } from "@shared/utils/person-colour.util";
import { initialRoom, withMe, withStreams, withVideo } from "./room.model";
import { activityOf, knownPeopleOf, myLiveOf, peopleOf, sharersOf, watchingOf } from "./room.selectors";

const AT = Date.parse("2026-10-29T10:05:00Z");

/** Me (P0000007) and Marina in the room; Marina shares her screen, and so do I. */
function room() {
  let model = withMe(initialRoom(), "P0000007", "Henrique Brauveres");
  model = withVideo(model, [{ identity: "P0000002", name: "Marina Souza" }], "connected", AT);
  model = withStreams(
    model,
    anAnswer({ streams: [aLiveStream(), aLiveStream({ code: "P0000007", name: "Henrique Brauveres", mine: true })] }),
    AT,
  );
  return model;
}

describe("what the room shows", () => {
  it("lists me first, in the colour everyone sees me in", () => {
    expect(peopleOf(room()).map((p) => [p.id, p.name, p.hue])).toEqual([
      ["P0000007", "Henrique Brauveres", hueOf("P0000007")],
      ["P0000002", "Marina Souza", hueOf("P0000002")],
    ]);
  });

  it("still names people who left, for the activity", () => {
    const left = withVideo(room(), [], "connected", AT);
    expect(peopleOf(left).map((p) => p.id)).toEqual(["P0000007"]);
    expect(knownPeopleOf(left).map((p) => p.id)).toEqual(["P0000007", "P0000002"]);
  });

  it("knows which of my streams are live", () => {
    expect(myLiveOf(room())).toEqual({ screen: true, camera: false });
  });

  it("gives each sharer their streams with what the video room has: theirs from the server, mine from this browser", () => {
    const screen = { video: aTrack(), setQuality: () => {} };
    const mine = aTrack();
    const video: VideoRoomState = {
      ...START,
      remote: { P0000002: someMedia({ screen, hasVoice: true, speaking: true }) },
      local: { screen: mine },
    };
    const [marina, me] = sharersOf(room(), video);
    expect(marina).toMatchObject({ isMe: false, person: { id: "P0000002" }, hasVoice: true, speaking: true });
    expect(marina?.screen?.remote).toBe(screen);
    expect(me).toMatchObject({ isMe: true, person: { id: "P0000007" } });
    expect(me?.screen?.local).toBe(mine);
    expect(me?.speaking).toBeUndefined();
  });

  it("gives who watches what, and nothing from an older API", () => {
    expect(watchingOf(initialRoom())).toEqual({});
  });

  it("puts the activity in order, the video room's joins with the room's own events", () => {
    const joined = { id: "lk1", at: AT - 1000, kind: "joined" as const, actorId: "P0000002" };
    const stopped = withStreams(room(), anAnswer({ streams: [] }), AT + 1000);
    expect(activityOf(stopped, [joined]).map((e) => e.kind)).toEqual(["joined", "stopped", "stopped"]);
  });
});
