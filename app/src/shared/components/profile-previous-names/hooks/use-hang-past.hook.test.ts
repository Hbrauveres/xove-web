import { renderHook } from "@testing-library/react";
import { expect, it, onTestFinished, vi } from "vitest";
import { useHangPast } from "./use-hang-past.hook";

/** A panel and the control it hangs from, at a given place on the screen. */
function aPanel(at: { left: number; bottom: number }) {
  const from = document.createElement("span");
  const panel = document.createElement("section");
  document.body.append(from, panel);
  onTestFinished(() => {
    from.remove();
    panel.remove();
  });
  const place = { ...at };
  from.getBoundingClientRect = () => ({ left: place.left, bottom: place.bottom }) as DOMRect;
  Object.defineProperty(panel, "offsetWidth", { value: 240 });
  const shown = vi.fn();
  panel.showPopover = shown;
  return { from: { current: from }, panel: { current: panel }, place, shown };
}

it("puts the panel in the top layer, under the control it hangs from", () => {
  const { from, panel, shown } = aPanel({ left: 120, bottom: 300 });
  renderHook(() => useHangPast(panel, from));
  expect(shown).toHaveBeenCalledTimes(1);
  expect(panel.current.getAttribute("popover")).toBe("manual");
  expect(panel.current.style.getPropertyValue("--from-left")).toBe("120px");
  expect(panel.current.style.getPropertyValue("--from-bottom")).toBe("300px");
});

it("follows the control when what holds it scrolls, and stops once gone", () => {
  const { from, panel, place } = aPanel({ left: 120, bottom: 300 });
  const { unmount } = renderHook(() => useHangPast(panel, from));
  place.bottom = 240;
  document.body.dispatchEvent(new Event("scroll"));
  expect(panel.current.style.getPropertyValue("--from-bottom")).toBe("240px");
  unmount();
  place.bottom = 100;
  document.body.dispatchEvent(new Event("scroll"));
  expect(panel.current.style.getPropertyValue("--from-bottom")).toBe("240px");
});

it("stays inside the window, 8 px from its right edge, when its control is near it", () => {
  const { from, panel } = aPanel({ left: window.innerWidth - 100, bottom: 300 });
  renderHook(() => useHangPast(panel, from));
  expect(panel.current.style.getPropertyValue("--from-left")).toBe(`${window.innerWidth - 240 - 8}px`);
});
