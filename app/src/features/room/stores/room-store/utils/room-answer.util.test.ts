import { describe, expect, it } from "vitest";
import { aLiveStream, anAnswer } from "../../../../../testing/factories/streams-state.factory";
import { myIdIn, picturesIn, watchesOf, withNames } from "./room-answer.util";

describe("withNames", () => {
  it("adds new names, and keeps the same record when nothing is new", () => {
    const names = { P0000002: "Marina" } as const;
    expect(withNames(names, [["P0000002", "Marina"]])).toBe(names);
    expect(withNames(names, [["P0000003", "Rafa"]])).toEqual({ P0000002: "Marina", P0000003: "Rafa" });
  });
});

describe("watchesOf", () => {
  it("gives who watches whom, by room id", () => {
    const answer = anAnswer({ watching: [{ code: "P0000003", sharerCode: "P0000002", kind: "screen", mine: false }] });
    expect(watchesOf(null, answer)).toEqual({ P0000003: { sharerId: "P0000002", kind: "screen" } });
  });

  it("keeps the same record when nothing changed, and nothing from an older API", () => {
    const answer = anAnswer({ watching: [{ code: "P0000003", sharerCode: "P0000002", kind: "screen", mine: false }] });
    const before = watchesOf(null, answer);
    expect(watchesOf(before, answer)).toBe(before);
    expect(watchesOf(before, anAnswer())).toBeNull();
  });
});

describe("myIdIn", () => {
  it("finds my id in anything the API marks as mine", () => {
    expect(myIdIn(anAnswer({ streams: [aLiveStream({ code: "P0000007", mine: true })] }))).toBe("P0000007");
  });

  it("is null when nothing is mine", () => {
    expect(myIdIn(anAnswer({ streams: [aLiveStream()] }))).toBeNull();
  });
});

describe("picturesIn", () => {
  it("keeps the pictures of those who have one, sharing or here, by code", () => {
    const answer = anAnswer({
      streams: [aLiveStream({ code: "P0000007", picture: "/api/people/P0000007/picture?v=2" })],
      here: [
        { code: "P0000003", name: "Ana", picture: null, since: "2026-12-03T10:00:00Z", mine: false },
        {
          code: "P0000999",
          name: "Veres",
          picture: "/api/people/P0000999/picture?v=1",
          since: "2026-12-03T10:00:00Z",
          mine: true,
        },
      ],
    });

    expect(picturesIn(answer)).toEqual({
      P0000007: "/api/people/P0000007/picture?v=2",
      P0000999: "/api/people/P0000999/picture?v=1",
    });
  });
});
