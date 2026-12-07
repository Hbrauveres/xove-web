import { describe, expect, it } from "vitest";
import { personNote } from "./person-note.util";

/** Me, and everyone else called Bruno. */
const who = (name = "Bruno") => ({ meId: "me", nameOf: () => name });

describe("the line under a person's name", () => {
  it("says what they share", () => {
    const sharing = {
      a: { screen: true, camera: true },
      b: { screen: true, camera: false },
      c: { screen: false, camera: true },
    };
    expect(personNote("a", sharing, {}, who())).toEqual({ words: "Sharing screen and camera", name: null });
    expect(personNote("b", sharing, {}, who())).toEqual({ words: "Sharing their screen", name: null });
    expect(personNote("c", sharing, {}, who())).toEqual({ words: "Sharing their camera", name: null });
  });

  it("says whose stream they watch, or that they're just in the room", () => {
    const live = { bruno: { screen: true, camera: false }, me: { screen: false, camera: true } };
    expect(personNote("d", live, { d: { sharerId: "bruno", kind: "screen" } }, who())).toEqual({
      words: "Watching",
      name: "Bruno",
    });
    expect(personNote("d", live, { d: { sharerId: "me", kind: "camera" } }, who())).toEqual({
      words: "Watching you",
      name: null,
    });
    expect(personNote("d", live, {}, who())).toEqual({ words: "In the room", name: null });
  });

  it('knows me by my id, not my name: someone called "you" is named', () => {
    const live = { bruno: { screen: true, camera: false } };
    expect(personNote("d", live, { d: { sharerId: "bruno", kind: "screen" } }, who("you"))).toEqual({
      words: "Watching",
      name: "you",
    });
  });

  it("never says they watch someone who isn't live: after everyone stops, they're just in the room", () => {
    const stopped = { bruno: { screen: false, camera: false } };
    expect(personNote("d", stopped, { d: { sharerId: "bruno", kind: "screen" } }, who())).toEqual({
      words: "In the room",
      name: null,
    });
    expect(personNote("d", {}, { d: { sharerId: "bruno", kind: "screen" } }, who())).toEqual({
      words: "In the room",
      name: null,
    });
  });
});
