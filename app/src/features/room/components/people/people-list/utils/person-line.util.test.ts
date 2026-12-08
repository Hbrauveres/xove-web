import { describe, expect, it } from "vitest";
import { personLine } from "./person-line.util";

/** Who's who: me, and the names of Marina and Rafa, who are live. */
const who = () => ({ meId: "ME", nameOf: (id: string) => ({ M: "Marina", R: "Rafa" })[id] ?? "someone" });
const live = () => new Set(["M", "R"]);

describe("the line under a name in Watching", () => {
  it("names who they watch, apart, so it's capped like every name", () => {
    expect(personLine({ sharerId: "M", kind: "screen" }, live(), who())).toEqual({ words: "Watching", name: "Marina" });
  });

  it("says I'm the one watched, by my id", () => {
    expect(personLine({ sharerId: "ME", kind: "camera" }, new Set(["ME"]), who())).toEqual({
      words: "Watching you",
      name: null,
    });
  });

  it("hangs around when they watch nobody, or someone who stopped", () => {
    expect(personLine(undefined, live(), who())).toEqual({ words: "Hanging around", name: null });
    expect(personLine({ sharerId: "B", kind: "screen" }, live(), who())).toEqual({
      words: "Hanging around",
      name: null,
    });
  });
});
