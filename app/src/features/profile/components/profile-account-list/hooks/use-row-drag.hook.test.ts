import { act, renderHook } from "@testing-library/react";
import type { PointerEvent } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useRowDrag } from "./use-row-drag.hook";

const rows = [0, 1, 2].map((i) => ({ getBoundingClientRect: () => DOMRect.fromRect({ y: i * 50, height: 44 }) }));
const list = { current: { children: rows } as unknown as HTMLOListElement };
const at = (clientY: number) => ({ clientY, pointerId: 1, currentTarget: {} }) as unknown as PointerEvent<HTMLElement>;

afterEach(() => {
  vi.useRealTimers();
});

it("drops nothing when the row is let go over its own place", () => {
  vi.useFakeTimers();
  const onDrop = vi.fn();
  const { result } = renderHook(() => useRowDrag(list, onDrop));
  act(() => result.current.onPointerDown(1)(at(70)));
  act(() => result.current.onPointerMove(at(75)));
  act(() => result.current.onPointerUp());
  act(() => vi.advanceTimersByTime(180));
  expect(onDrop).not.toHaveBeenCalled();
  expect(result.current.shiftOf(1)).toEqual({ y: 0, held: false, snap: false });
});

it("slides the rows above down when a row is dragged up, and drops it there once it has settled", () => {
  vi.useFakeTimers();
  const onDrop = vi.fn();
  const { result } = renderHook(() => useRowDrag(list, onDrop));
  act(() => result.current.onPointerDown(2)(at(120)));
  act(() => result.current.onPointerMove(at(15)));
  expect([0, 1].map((r) => result.current.shiftOf(r).y)).toEqual([50, 50]);
  act(() => result.current.onPointerUp());
  act(() => vi.advanceTimersByTime(179));
  expect(onDrop).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1));
  expect(onDrop).toHaveBeenCalledWith(2, 0);
  // Put in place at once that frame: nothing glides back.
  expect(result.current.shiftOf(0)).toEqual({ y: 0, held: false, snap: true });
});

it("ignores a move with nothing held", () => {
  const onDrop = vi.fn();
  const { result } = renderHook(() => useRowDrag(list, onDrop));
  act(() => result.current.onPointerMove(at(40)));
  act(() => result.current.onPointerUp());
  expect(result.current.shiftOf(0).y).toBe(0);
  expect(onDrop).not.toHaveBeenCalled();
});
