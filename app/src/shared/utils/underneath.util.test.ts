import { describe, expect, it } from "vitest";
import { PAGE_LOAD } from "@shared/constants/page-load.constants";
import { placeOf, screenStateFrom, underneathOf } from "./underneath.util";

const aRoom = () => ({ pathname: "/room", search: "", hash: "" });
const aBox = () => ({ left: 10, top: 20, width: 300, height: 200 });

describe("underneathOf", () => {
  it("reads the room kept underneath a screen opened in this page load", () => {
    expect(underneathOf({ underneath: aRoom(), load: PAGE_LOAD })).toEqual(aRoom());
  });

  it("finds nothing under an entry from an earlier load: a reload shows the screen alone", () => {
    expect(underneathOf({ underneath: aRoom(), load: "an earlier load" })).toBeNull();
    expect(underneathOf({ underneath: aRoom() })).toBeNull();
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
    expect(screenStateFrom({ ...aRoom(), search: "?s=live" }, aBox())).toEqual({
      underneath: { ...aRoom(), search: "?s=live" },
      load: PAGE_LOAD,
      from: aBox(),
    });
  });

  it("keeps the same room under a screen opened from another screen over it", () => {
    const admin = { pathname: "/admin", search: "", hash: "", state: { underneath: aRoom(), load: PAGE_LOAD } };
    expect(screenStateFrom(admin)).toEqual({ underneath: aRoom(), load: PAGE_LOAD, from: undefined });
  });

  it("opens alone from anywhere else", () => {
    expect(screenStateFrom({ pathname: "/u/P0000002", search: "", hash: "" })).toBeNull();
  });
});

describe("placeOf", () => {
  it("gives the popup's box a screen grew from", () => {
    expect(placeOf({ underneath: aRoom(), load: PAGE_LOAD, from: aBox() })).toEqual(aBox());
  });

  it("gives nothing without a room underneath or a whole box", () => {
    expect(placeOf({ from: aBox() })).toBeNull();
    expect(placeOf({ underneath: aRoom(), load: PAGE_LOAD })).toBeNull();
    expect(placeOf({ underneath: aRoom(), load: PAGE_LOAD, from: { left: 1 } })).toBeNull();
  });
});
