import { act, renderHook } from "@testing-library/react";
import type { KeyboardEvent, WheelEvent } from "react";
import { expect, it, vi } from "vitest";
import { useCropView } from "./use-crop-view.hook";

const photo = { width: 2000, height: 1000 } as ImageBitmap;
const square = { width: 512, height: 512 };
const key = (k: string) =>
  ({ key: k, shiftKey: false, preventDefault: vi.fn() }) as unknown as KeyboardEvent<HTMLCanvasElement>;

it("zooms, and moves with the arrow keys, never past the image's edges", () => {
  const { result } = renderHook(() => useCropView({ current: null }, photo, square));

  act(() => result.current.zoom(2));
  expect(result.current.view.zoom).toBe(2);
  for (let i = 0; i < 200; i++) act(() => result.current.onKeyDown(key("ArrowRight")));
  // At zoom 2 the image is 2048 px wide in a 512 px frame: it moves at most 768 px each way.
  expect(result.current.view.x).toBe(768);
});

it("zooms by the wheel, between the whole frame and four times it", () => {
  const { result } = renderHook(() => useCropView({ current: null }, photo, square));
  act(() => result.current.onWheel({ deltaY: -100 } as WheelEvent<HTMLCanvasElement>));
  expect(result.current.view.zoom).toBeCloseTo(1.2);
  act(() => result.current.onWheel({ deltaY: 100 } as WheelEvent<HTMLCanvasElement>));
  act(() => result.current.onWheel({ deltaY: 100 } as WheelEvent<HTMLCanvasElement>));
  expect(result.current.view.zoom).toBe(1);
  act(() => result.current.zoom(9));
  expect(result.current.view.zoom).toBe(4);
});

it("does nothing with no image, and starts a new image whole and centred", () => {
  const { result, rerender } = renderHook(({ image }) => useCropView({ current: null }, image, square), {
    initialProps: { image: null as ImageBitmap | null },
  });
  act(() => result.current.zoom(2));
  expect(result.current.view.zoom).toBe(1);
  rerender({ image: photo });
  act(() => result.current.zoom(2));
  rerender({ image: { width: 900, height: 300 } as ImageBitmap });
  expect(result.current.view).toEqual({ zoom: 1, x: 0, y: 0 });
});
