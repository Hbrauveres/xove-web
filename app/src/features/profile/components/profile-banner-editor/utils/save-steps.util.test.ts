import { describe, expect, it } from "vitest";
import type { PartLocks } from "@shared/types/banner-palette.types";
import type { BannerDraft } from "../../../types/banner-draft.types";
import { canSave, saveSteps } from "./save-steps.util";

const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const violet = { colour: "#7b3fd6", strength: 70, x: 20, y: 30 };
const draft = (kept: Partial<BannerDraft> = {}): BannerDraft => ({
  tab: "colours",
  palette: { type: "spots", count: 1, colours: [violet, violet, violet], locks: [open(), open(), open()] },
  crop: null,
  removed: false,
  ...kept,
});
const look = (shows: "image" | "colours") => ({
  kind: "look",
  look: { shows, colours: { type: "spots", colours: [violet] } },
});

describe("Save's steps", () => {
  it("on Colours, saves the colours to show", () => {
    expect(saveSteps(draft(), true)).toEqual([look("colours")]);
  });

  it("on Image with the kept picture, shows it again with no upload, keeping the colours", () => {
    expect(saveSteps(draft({ tab: "image" }), true)).toEqual([look("image")]);
  });

  it("uploads a new picture first, then says what shows", () => {
    const crop = new Blob();
    expect(saveSteps(draft({ tab: "image", crop }), true)).toEqual([{ kind: "upload", crop }, look("image")]);
  });

  it("removes the kept picture first when it was taken away", () => {
    expect(saveSteps(draft({ removed: true }), true)).toEqual([{ kind: "remove" }, look("colours")]);
    expect(saveSteps(draft({ removed: true }), false)).toEqual([look("colours")]);
  });
});

describe("whether Save can be used", () => {
  it("always on Colours, and on Image only with a picture to show", () => {
    expect(canSave(draft(), false)).toBe(true);
    expect(canSave(draft({ tab: "image" }), false)).toBe(false);
    expect(canSave(draft({ tab: "image" }), true)).toBe(true);
    expect(canSave(draft({ tab: "image", removed: true }), true)).toBe(false);
    expect(canSave(draft({ tab: "image", crop: new Blob() }), false)).toBe(true);
  });
});
