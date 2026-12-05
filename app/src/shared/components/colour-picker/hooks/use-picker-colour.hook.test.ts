import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { usePickerColour } from "./use-picker-colour.hook";

describe("the picker's colour", () => {
  it("sets a typed code only once it's whole, and puts the code back when left half typed", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => usePickerColour("#7b3fd6", onChange));
    act(() => result.current.type("2fc1"));
    expect(onChange).not.toHaveBeenCalled();
    act(() => result.current.type("2FC1C9"));
    expect(onChange).toHaveBeenLastCalledWith("#2fc1c9");
    act(() => result.current.type("#1"));
    act(() => result.current.leaveCode());
    expect(result.current.code).toBe("#7b3fd6");
  });

  it("keeps its hue through a grey", () => {
    const { result } = renderHook(() => usePickerColour("#3f7be0", () => undefined));
    const hue = result.current.hsv.h;
    act(() => result.current.pick({ h: hue, s: 0, v: 0.5 }));
    expect(result.current.hsv.h).toBe(hue);
  });

  it("follows a colour from outside, keeping its hue for a grey", () => {
    const { result, rerender } = renderHook(({ colour }) => usePickerColour(colour, () => undefined), {
      initialProps: { colour: "#3f7be0" },
    });
    const hue = result.current.hsv.h;
    rerender({ colour: "#e0744a" });
    expect(result.current.code).toBe("#e0744a");
    expect(result.current.hsv.h).toBeCloseTo(17, 0);
    rerender({ colour: "#808080" });
    expect(result.current.hsv.h).toBeCloseTo(17, 0);
    expect(hue).not.toBeCloseTo(17, 0);
  });
});
