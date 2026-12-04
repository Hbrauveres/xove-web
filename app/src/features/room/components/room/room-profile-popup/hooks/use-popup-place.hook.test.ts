import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { usePopupPlace } from "./use-popup-place.hook";

const box = (left: number, top: number, width: number, height: number) =>
  ({ left, top, right: left + width, bottom: top + height, width, height }) as DOMRect;

it("places the popup from what opened it, once drawn", () => {
  vi.stubGlobal("innerWidth", 1280);
  vi.stubGlobal("innerHeight", 720);
  const panel = document.createElement("div");
  panel.getBoundingClientRect = () => box(0, 0, 340, 300);
  const anchor = document.createElement("button");
  anchor.getBoundingClientRect = () => box(900, 120, 340, 40);

  const ref = { current: panel };
  const opened = { code: "K7Q4M2XP", anchor, side: "beside" as const };

  const { result } = renderHook(() => usePopupPlace(ref, opened));

  expect(result.current).toEqual({ left: 552, top: 120 });
});
