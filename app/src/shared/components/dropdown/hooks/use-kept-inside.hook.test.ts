import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useKeptInside } from "./use-kept-inside.hook";

const aPanel = (left: number, width: number) => {
  const el = document.createElement("div");
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue(new DOMRect(left, 0, width, 100));
  return el;
};

it("shifts an open panel back inside the window, and again when the window changes", () => {
  vi.stubGlobal("innerWidth", 1280);
  const el = aPanel(1100, 340);
  renderHook(() => useKeptInside({ current: el }, true));
  expect(el.style.getPropertyValue("--kept-shift")).toBe("-168px");

  vi.stubGlobal("innerWidth", 1600);
  window.dispatchEvent(new Event("resize"));
  expect(el.style.getPropertyValue("--kept-shift")).toBe("0px");
});

it("leaves a closed panel alone", () => {
  const el = aPanel(1100, 340);
  renderHook(() => useKeptInside({ current: el }, false));
  expect(el.style.getPropertyValue("--kept-shift")).toBe("");
});
