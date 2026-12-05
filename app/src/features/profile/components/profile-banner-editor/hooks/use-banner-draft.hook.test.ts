import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useBannerDraft } from "./use-banner-draft.hook";

const violet = { colour: "#7b3fd6", strength: 70, x: 20, y: 30 };
const coral = { colour: "#e0744a", strength: 80, x: 70, y: 40 };
const source = {
  banner: "/api/people/K7Q4M2XP/banner?v=2",
  colours: { type: "spots" as const, colours: [violet, coral] },
  shows: "colours" as const,
  code: "K7Q4M2XP",
  hue: 270,
};
const draft = () => renderHook(() => useBannerDraft(source, () => 0.5)).result;

describe("the banner editor's draft", () => {
  it("changes a colour, its strength, the count and the type, in the draft only", () => {
    const result = draft();
    act(() => result.current.colour(0, "#2fc1c9"));
    act(() => result.current.strength(1, 35));
    act(() => result.current.count(3));
    act(() => result.current.type("bars"));
    const { palette } = result.current.draft;
    expect(palette.colours[0]?.colour).toBe("#2fc1c9");
    expect(palette.colours[1]?.strength).toBe(35);
    expect(palette).toMatchObject({ count: 3, type: "bars" });
    expect(palette.colours[2]).toMatchObject({ x: 80, y: 70 });
  });

  it("rolls the dice, keeping a locked colour", () => {
    const result = draft();
    act(() => result.current.lock(0, "colour"));
    act(() => result.current.roll());
    const { colours } = result.current.draft.palette;
    expect(colours[0]?.colour).toBe(violet.colour);
    expect(colours[1]?.colour).not.toBe(coral.colour);
  });

  it("shows a new crop over the kept picture, and nothing once it's removed", () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:new");
    const result = draft();
    expect(result.current.picture).toBe(source.banner);
    act(() => result.current.crop(new Blob()));
    expect(result.current.picture).toBe("blob:new");
    act(() => result.current.remove());
    expect(result.current.picture).toBeNull();
    expect(result.current.draft).toMatchObject({ crop: null, removed: true });
  });

  it("switches tabs and says when a picture is being cropped", () => {
    const result = draft();
    act(() => result.current.tab("image"));
    act(() => result.current.setCropping(true));
    expect(result.current.draft.tab).toBe("image");
    expect(result.current.cropping).toBe(true);
  });
});
