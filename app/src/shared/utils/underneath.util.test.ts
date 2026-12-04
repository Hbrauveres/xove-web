import { describe, expect, it } from "vitest";
import { placeOf, screenStateFrom, underneathOf } from "./underneath.util";

const room = { pathname: "/room", search: "", hash: "" };
const box = { left: 10, top: 20, width: 300, height: 200 };

describe("underneathOf", () => {
  it("reads the room kept underneath a screen", () => {
    expect(underneathOf({ underneath: room })).toEqual(room);
  });

  it("finds nothing in an entry opened alone, or holding something else", () => {
    expect(underneathOf(null)).toBeNull();
    expect(underneathOf(undefined)).toBeNull();
    expect(underneathOf({ other: 1 })).toBeNull();
    expect(underneathOf({ underneath: "room" })).toBeNull();
    expect(underneathOf({ underneath: { search: "" } })).toBeNull();
  });
});

describe("screenStateFrom", () => {
  it("keeps the room underneath a screen opened from it", () => {
    expect(screenStateFrom({ ...room, search: "?s=live" }, box)).toEqual({
      underneath: { ...room, search: "?s=live" },
      from: box,
    });
  });

  it("keeps the same room under a screen opened from another screen over it", () => {
    const admin = { pathname: "/admin", search: "", hash: "", state: { underneath: room } };
    expect(screenStateFrom(admin)).toEqual({ underneath: room, from: undefined });
  });

  it("opens alone from anywhere else", () => {
    expect(screenStateFrom({ pathname: "/u/P0000002", search: "", hash: "" })).toBeNull();
  });
});

describe("placeOf", () => {
  it("gives the popup's box a screen grew from", () => {
    expect(placeOf({ underneath: room, from: box })).toEqual(box);
  });

  it("gives nothing without a room underneath or a whole box", () => {
    expect(placeOf({ from: box })).toBeNull();
    expect(placeOf({ underneath: room })).toBeNull();
    expect(placeOf({ underneath: room, from: { left: 1 } })).toBeNull();
  });
});
