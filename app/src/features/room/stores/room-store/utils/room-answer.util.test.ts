import { describe, expect, it } from "vitest";
import { aLiveStream, anAnswer } from "../../../../../testing/factories/streams-state.factory";
import { myIdIn, watchesOf, withNames } from "./room-answer.util";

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
