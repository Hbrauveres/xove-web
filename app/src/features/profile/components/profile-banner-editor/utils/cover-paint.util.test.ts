import { describe, expect, it } from "vitest";
import type { PartLocks } from "@shared/types/banner-palette.types";
import type { BannerDraft } from "../../../types/banner-draft.types";
import { coverPaint } from "./cover-paint.util";

const open = (): PartLocks => ({ colour: false, strength: false, place: false });
const violet = { colour: "#7b3fd6", strength: 70, x: 20, y: 30 };
const draft = (tab: BannerDraft["tab"]): BannerDraft => ({
  tab,
  palette: { type: "spots", count: 1, colours: [violet, violet, violet], locks: [open(), open(), open()] },
  crop: null,
  removed: false,
});

describe("the cover's paint", () => {
  it("draws the colours on Colours, whatever picture is kept", () => {
    expect(coverPaint(draft("colours"), "/api/people/K7Q4M2XP/banner?v=2")).toBe("#7b3fd6");
  });

  it("covers the cover with the picture on Image, and draws nothing without one", () => {
    expect(coverPaint(draft("image"), "blob:new")).toBe('center / cover no-repeat url("blob:new")');
    expect(coverPaint(draft("image"), null)).toBe("none");
  });
});
