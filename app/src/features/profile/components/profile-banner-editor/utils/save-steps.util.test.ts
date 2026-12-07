import { describe, expect, it } from "vitest";
import type { PartLocks } from "@shared/types/banner-palette.types";
import type { BannerDraft } from "../../../types/banner-draft.types";
import { bannerSteps, canSave, saveSteps } from "./save-steps.util";

const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const violet = { colour: "#7b3fd6", strength: 70, x: 20, y: 30 };
const draft = (kept: Partial<BannerDraft> = {}): BannerDraft => ({
  tab: "colours",
  palette: { count: 1, colours: [violet, violet, violet], locks: [open(), open(), open()] },
  ...kept,
});
const look = (shows: "image" | "colours") => ({
  kind: "look",
  look: { shows, colours: { type: "spots", colours: [violet] } },
});

const crop = { kind: "crop" as const, original: "B0000001", crop: { x: 0, y: 0, w: 1500, h: 500 } };

describe("Save's steps", () => {
  it("on Colours, saves the colours to show", () => {
    expect(saveSteps(draft(), null)).toEqual([look("colours")]);
  });

  it("on Image with the picture as it was, shows it again with no image call, keeping the colours", () => {
    expect(saveSteps(draft({ tab: "image" }), null)).toEqual([look("image")]);
  });

  it("keeps a changed picture first, then says what shows, on either tab", () => {
    expect(saveSteps(draft({ tab: "image" }), crop)).toEqual([{ kind: "image", save: crop }, look("image")]);
    expect(saveSteps(draft(), crop)).toEqual([{ kind: "image", save: crop }, look("colours")]);
  });

  it("asks the image editor for its photo only when it changed", async () => {
    const toSave = async () => crop;
    expect(await bannerSteps(draft(), { changed: false, toSave })).toEqual([look("colours")]);
    expect(await bannerSteps(draft(), { changed: true, toSave })).toHaveLength(2);
  });
});

describe("whether Save can be used", () => {
  it("not before anything changed since it opened", () => {
    expect(canSave(draft(), draft(), { shown: false, changed: false })).toBe(false);
    expect(canSave(draft({ tab: "image" }), draft({ tab: "image" }), { shown: true, changed: false })).toBe(false);
  });

  it("once the tab, a colour or the photo changed", () => {
    const red = { ...violet, colour: "#d63f3f" };
    const recoloured = draft({ palette: { ...draft().palette, colours: [red, violet, violet] } });
    expect(canSave(draft({ tab: "image" }), draft(), { shown: true, changed: false })).toBe(true);
    expect(canSave(recoloured, draft(), { shown: false, changed: false })).toBe(true);
    expect(canSave(draft(), draft(), { shown: true, changed: true })).toBe(true);
  });

  it("never on Image with no photo to show", () => {
    expect(canSave(draft({ tab: "image" }), draft(), { shown: false, changed: true })).toBe(false);
  });
});
