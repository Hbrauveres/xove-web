import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { aRoomSession, aStagePick } from "../../../../../testing/factories/room-session.factory";
import { aSharer } from "../../../../../testing/factories/sharer.factory";
import type { SessionCore } from "../types/room-session.types";
import { useSessionPeople } from "./use-session-people.hook";

/** Bruno sharing his screen and on my stage, me watching him and talking; two seats of twenty taken. */
function setup() {
  const bruno = aSharer({ id: "bruno", name: "Bruno", kinds: ["screen"] });
  const me = { id: "me", name: "Henrique", hue: 210, online: true };
  const core = {
    sharers: [bruno],
    people: [me, bruno.person],
    me,
    watchingOf: { me: { sharerId: "bruno", kind: "screen" } },
    arrivedAt: { me: 2, bruno: 1 },
    seats: { total: 20, taken: 2, waiting: 0 },
    video: { voiceSpeaking: true },
  } as unknown as SessionCore;
  const stage = aRoomSession({ stage: { stage: aStagePick({ big: bruno, mainKind: "screen" }) } }).stage;
  return { bruno, me, core, stage };
}

describe("the people's part of the session", () => {
  it("gives the drawer who's here, who's live and on my stage, who watches whom, when each arrived, the seats", () => {
    const { bruno, me, core, stage } = setup();
    const { result } = renderHook(() => useSessionPeople(core, stage));
    expect(result.current).toEqual({
      hearOf: stage.hearing.hearOf,
      people: [me, bruno.person],
      meId: "me",
      sharers: [bruno],
      stageId: "bruno",
      watchingOf: { me: { sharerId: "bruno", kind: "screen" } },
      arrivedAt: { me: 2, bruno: 1 },
      seats: { total: 20, taken: 2, waiting: 0 },
      meTalking: true,
    });
  });

  it("has nobody on the stage while it's empty, and keeps the same value while nothing changes", () => {
    const { core } = setup();
    const stage = aRoomSession().stage;
    const { result, rerender } = renderHook(() => useSessionPeople(core, stage));
    const first = result.current;
    rerender();
    expect(first.stageId).toBeNull();
    expect(result.current).toBe(first);
  });
});
