import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useScrollMore } from "./use-scroll-more.hook";

function scroller(scrollTop: number) {
  const el = document.createElement("div");
  Object.defineProperties(el, {
    scrollHeight: { value: 900 },
    clientHeight: { value: 300 },
    scrollTop: { value: scrollTop, writable: true },
  });
  return el;
}

describe("following the list's scroll", () => {
  it("says which edges have more, as it scrolls", () => {
    const el = scroller(0);
    const { result } = renderHook(() => useScrollMore({ current: el }, 12));
    expect(result.current).toBe("bottom");
    act(() => {
      el.scrollTop = 600;
      el.dispatchEvent(new Event("scroll"));
    });
    expect(result.current).toBe("top");
  });
});
