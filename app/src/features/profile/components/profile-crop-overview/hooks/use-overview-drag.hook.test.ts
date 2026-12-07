import { act, renderHook } from "@testing-library/react";
import type { PointerEvent } from "react";
import { expect, it, vi } from "vitest";
import { useOverviewDrag } from "./use-overview-drag.hook";

const photo = { width: 3000, height: 1000 } as ImageBitmap;
// the overview shown at its own size, at the page's top left
const shown = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 640, height: 192 }) };
const pointer = (clientX: number) =>
  ({ clientX, clientY: 96, pointerId: 1, currentTarget: shown }) as unknown as PointerEvent<HTMLElement>;

it("moves the window where it's pressed, follows a drag, and stops once let go", () => {
  const onPlace = vi.fn();
  const { result } = renderHook(() => useOverviewDrag(photo, { zoom: 2, x: 0, y: 0 }, onPlace));

  act(() => result.current.onPointerDown(pointer(40)));
  act(() => result.current.onPointerMove(pointer(60)));
  act(() => result.current.onPointerUp());
  act(() => result.current.onPointerMove(pointer(600)));

  expect(onPlace).toHaveBeenCalledTimes(2);
  expect(onPlace.mock.calls[1]![0].x).toBeLessThan(onPlace.mock.calls[0]![0].x);
});
