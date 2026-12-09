import { describe, expect, it } from "vitest";
import type { PartLocks } from "@shared/types/banner-palette.types";
import type { BannerDraft } from "../../../types/banner-draft.types";
import { coverPaint } from "./cover-paint.util";

const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const violet = { colour: "#7b3fd6", strength: 100, x: 20, y: 30 };
const draft = (tab: BannerDraft["tab"]): BannerDraft => ({
  tab,
  palette: { count: 1, colours: [violet, violet, violet], locks: [open(), open(), open()] },
});

describe("the cover's paint", () => {
  it("draws the colours on Colours, and nothing on Image, where the photo is drawn", () => {
    expect(coverPaint(draft("colours"))).toBe("#7b3fd6");
    expect(coverPaint(draft("image"))).toBe("none");
  });
});
