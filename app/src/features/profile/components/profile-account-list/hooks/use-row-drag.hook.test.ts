import { act, renderHook } from "@testing-library/react";
import type { PointerEvent } from "react";
import { expect, it, vi } from "vitest";
import { useRowDrag } from "./use-row-drag.hook";

const newList = () => {
  const rows = [0, 1, 2].map((i) => ({ getBoundingClientRect: () => DOMRect.fromRect({ y: i * 50, height: 44 }) }));
  return { current: { children: rows } as unknown as HTMLOListElement };
};
const at = (clientY: number) => ({ clientY, pointerId: 1, currentTarget: {} }) as unknown as PointerEvent<HTMLElement>;

it("drops nothing when the row is let go over its own place", () => {
  vi.useFakeTimers();
  const onDrop = vi.fn();
  const { result } = renderHook(() => useRowDrag(newList(), onDrop));
  act(() => result.current.onPointerDown(1)(at(70)));
  act(() => result.current.onPointerMove(at(75)));
  act(() => result.current.onPointerUp());
  act(() => vi.advanceTimersByTime(180));
  expect(onDrop).not.toHaveBeenCalled();
  expect(result.current.shiftOf(1)).toEqual({ y: 0, held: false, settling: false, snap: false });
});

it("slides the rows above down when a row is dragged up, and drops it there once it has settled", () => {
  vi.useFakeTimers();
  const onDrop = vi.fn();
  const { result } = renderHook(() => useRowDrag(newList(), onDrop));
  act(() => result.current.onPointerDown(2)(at(120)));
  act(() => result.current.onPointerMove(at(15)));
  expect([0, 1].map((r) => result.current.shiftOf(r).y)).toEqual([50, 50]);
  act(() => result.current.onPointerUp());
  // Let go: it glides to the top, still above the others; a press meanwhile doesn't start another drag.
  expect(result.current.shiftOf(2)).toEqual({ y: -100, held: false, settling: true, snap: false });
  act(() => result.current.onPointerDown(0)(at(10)));
  act(() => vi.advanceTimersByTime(179));
  expect(onDrop).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1));
  expect(onDrop).toHaveBeenCalledWith(2, 0);
  // Put in place at once that frame: nothing glides back.
  expect(result.current.shiftOf(0)).toEqual({ y: 0, held: false, settling: false, snap: true });
});

it("ignores a move with nothing held", () => {
  const onDrop = vi.fn();
  const { result } = renderHook(() => useRowDrag(newList(), onDrop));
  act(() => result.current.onPointerMove(at(40)));
  act(() => result.current.onPointerUp());
  expect(result.current.shiftOf(0).y).toBe(0);
  expect(onDrop).not.toHaveBeenCalled();
});

it("drops nothing once the list is gone", () => {
  vi.useFakeTimers();
  const onDrop = vi.fn();
  const { result, unmount } = renderHook(() => useRowDrag(newList(), onDrop));
  act(() => result.current.onPointerDown(0)(at(20)));
  act(() => result.current.onPointerMove(at(120)));
  act(() => result.current.onPointerUp());
  unmount();
  vi.advanceTimersByTime(180);
  expect(onDrop).not.toHaveBeenCalled();
});
