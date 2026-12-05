import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PICKER } from "../constants/colour-picker.constants";
import { usePickerPlace } from "./use-picker-place.hook";

const button = (top: number) => {
  const el = document.createElement("button");
  vi.spyOn(el, "getBoundingClientRect").mockImplementation(() =>
    DOMRect.fromRect({ x: 300, y: top, width: 40, height: 36 }),
  );
  return { current: el };
};

describe("where the open picker floats", () => {
  it("is measured from its button as it opens, and nothing while closed", () => {
    vi.stubGlobal("innerWidth", 1920);
    vi.stubGlobal("innerHeight", 1080);
    const anchor = button(200);
    const { result, rerender } = renderHook(({ open }) => usePickerPlace(anchor, open), {
      initialProps: { open: false },
    });
    expect(result.current).toBeNull();
    rerender({ open: true });
    expect(result.current).toEqual({ left: 300, top: 236 + PICKER.gap });
  });

  it("follows its button when the page scrolls", () => {
    vi.stubGlobal("innerWidth", 1920);
    vi.stubGlobal("innerHeight", 1080);
    const anchor = button(200);
    const { result } = renderHook(() => usePickerPlace(anchor, true));
    vi.spyOn(anchor.current, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 300, y: 100, width: 40, height: 36 }),
    );
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(result.current?.top).toBe(136 + PICKER.gap);
  });
});
