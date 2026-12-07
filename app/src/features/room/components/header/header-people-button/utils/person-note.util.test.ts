import { describe, expect, it } from "vitest";
import { personNote } from "./person-note.util";

const nameOf = (id: string) => (id === "me" ? "you" : "Bruno");

describe("the line under a person's name", () => {
  it("says what they share", () => {
    const sharing = {
      a: { screen: true, camera: true },
      b: { screen: true, camera: false },
      c: { screen: false, camera: true },
    };
    expect(personNote("a", sharing, {}, nameOf)).toEqual({ words: "Sharing screen and camera", name: null });
    expect(personNote("b", sharing, {}, nameOf)).toEqual({ words: "Sharing their screen", name: null });
    expect(personNote("c", sharing, {}, nameOf)).toEqual({ words: "Sharing their camera", name: null });
  });

  it("says whose stream they watch, or that they're just in the room", () => {
    const live = { bruno: { screen: true, camera: false }, me: { screen: false, camera: true } };
    expect(personNote("d", live, { d: { sharerId: "bruno", kind: "screen" } }, nameOf)).toEqual({
      words: "Watching",
      name: "Bruno",
    });
    expect(personNote("d", live, { d: { sharerId: "me", kind: "camera" } }, nameOf)).toEqual({
      words: "Watching you",
      name: null,
    });
    expect(personNote("d", live, {}, nameOf)).toEqual({ words: "In the room", name: null });
  });

  it("never says they watch someone who isn't live: after everyone stops, they're just in the room", () => {
    const stopped = { bruno: { screen: false, camera: false } };
    expect(personNote("d", stopped, { d: { sharerId: "bruno", kind: "screen" } }, nameOf)).toEqual({
      words: "In the room",
      name: null,
    });
    expect(personNote("d", {}, { d: { sharerId: "bruno", kind: "screen" } }, nameOf)).toEqual({
      words: "In the room",
      name: null,
    });
  });
});
