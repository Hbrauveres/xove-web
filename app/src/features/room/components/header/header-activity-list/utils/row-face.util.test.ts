import { describe, expect, it } from "vitest";
import { hueOf } from "@shared/utils/person-colour.util";
import type { Friend } from "../../../../types/room-view.types";
import { rowFace } from "./row-face.util";

const ana: Friend = { id: "a", name: "Ana", hue: 120, picture: "/a.png", online: true };

describe("an activity row's face", () => {
  it("is the person's own face: their name, colour and picture", () => {
    expect(rowFace("a", [ana])).toEqual({ name: "Ana", hue: 120, photo: "/a.png" });
  });

  it("is someone no longer known's initial on the colour from their id", () => {
    expect(rowFace("gone", [ana])).toEqual({ name: "Someone", hue: hueOf("gone"), photo: null });
  });

  it("is none when no one did it", () => {
    expect(rowFace(null, [ana])).toBeNull();
  });
});
