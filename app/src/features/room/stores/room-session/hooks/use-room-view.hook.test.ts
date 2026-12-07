import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { START } from "../../../../../services/livekit-service";
import { aLiveStream, anAnswer } from "../../../../../testing/factories/streams-state.factory";
import { initialRoom, withMe, withStreams, withVideo } from "../../room-store";
import { useRoomView } from "./use-room-view.hook";

const AT = Date.parse("2026-10-29T10:05:00Z");

describe("what the room shows", () => {
  it("lists me first and knows which of my streams are live", () => {
    let model = withMe(initialRoom(), "P0000007", "Henrique Brauveres");
    model = withVideo(model, [{ identity: "P0000002", name: "Marina Souza" }], "connected", AT);
    model = withStreams(model, anAnswer({ streams: [aLiveStream({ code: "P0000007", mine: true })] }), AT);

    const view = renderHook(() => useRoomView(model, START, "Henrique Brauveres")).result.current;

    expect(view.people.map((p) => p.name)).toEqual(["Henrique Brauveres", "Marina Souza"]);
    expect(view.myLive).toEqual({ screen: true, camera: false });
    expect(view.sharers.map((s) => s.isMe)).toEqual([true]);
  });

  it("shows each sharer with their picture, and their new one once it changes", () => {
    const sharing = (picture: string) =>
      withStreams(initialRoom(), anAnswer({ streams: [aLiveStream({ code: "P0000002", picture })] }), AT);
    const hook = renderHook(({ model }) => useRoomView(model, START, "Henrique"), {
      initialProps: { model: sharing("/api/people/P0000002/picture?v=1") },
    });
    expect(hook.result.current.sharers[0]?.person.picture).toBe("/api/people/P0000002/picture?v=1");

    hook.rerender({ model: sharing("/api/people/P0000002/picture?v=2") });

    expect(hook.result.current.sharers[0]?.person.picture).toBe("/api/people/P0000002/picture?v=2");
  });

  it("shows me with my account's name before the room names me", () => {
    const view = renderHook(() => useRoomView(initialRoom(), START, "Henrique Brauveres")).result.current;
    expect(view.me.name).toBe("Henrique Brauveres");
    expect(view.people[0]?.name).toBe("Henrique Brauveres");
  });

  it("gives the same value while nothing changes", () => {
    const model = withMe(initialRoom(), "P0000007", "Henrique");
    const hook = renderHook(() => useRoomView(model, START, "Henrique"));
    const before = hook.result.current;
    hook.rerender();
    expect(hook.result.current).toBe(before);
  });
});
