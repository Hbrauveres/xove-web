import { act, renderHook } from "@testing-library/react";
import type { KeyboardEvent, WheelEvent } from "react";
import { expect, it, vi } from "vitest";
import { CROP_START } from "../constants/crop.constants";
import { usePhotoView } from "./use-photo-view.hook";

const photo = { width: 2000, height: 1000 } as ImageBitmap;
const key = (k: string) =>
  ({
    key: k,
    shiftKey: false,
    preventDefault: vi.fn(),
    currentTarget: { clientWidth: 880 },
  }) as unknown as KeyboardEvent<HTMLCanvasElement>;
const wheel = (deltaY: number) => ({ deltaY, deltaMode: 0 }) as WheelEvent<Element>;

it("opens where it was saved, and says it moved only once it does", () => {
  const start = { zoom: 2, x: 100, y: 0 };
  const { result } = renderHook(() => usePhotoView({ current: null }, photo, "picture", start));

  expect(result.current.view).toEqual(start);
  expect(result.current.moved).toBe(false);
  act(() => result.current.onKeyDown(key("ArrowLeft")));
  expect(result.current.moved).toBe(true);
});

it("moves with the arrow keys, never past the photo's edges", () => {
  const { result } = renderHook(() => usePhotoView({ current: null }, photo, "picture", CROP_START));

  act(() => result.current.zoom(2));
  for (let i = 0; i < 200; i++) act(() => result.current.onKeyDown(key("ArrowRight")));
  // At zoom 2 the photo is 2048 frame pixels wide over a 512 frame: it moves at most 768 each way.
  expect(result.current.view.x).toBe(768);
});

it("zooms with the wheel in proportion, from the frame covered up to four times", () => {
  const { result } = renderHook(() => usePhotoView({ current: null }, photo, "picture", CROP_START));

  act(() => result.current.onWheel(wheel(-200)));
  expect(result.current.view.zoom).toBeGreaterThan(1.2);
  act(() => result.current.onWheel(wheel(5000)));
  expect(result.current.view.zoom).toBe(1);
  act(() => result.current.zoom(9));
  expect(result.current.view.zoom).toBe(4);
});

it("starts another photo where it was saved, forgetting the last one's view", () => {
  const { result, rerender } = renderHook(
    ({ image, start }) => usePhotoView({ current: null }, image, "banner", start),
    { initialProps: { image: photo, start: CROP_START } },
  );
  act(() => result.current.zoom(3));

  rerender({ image: { width: 3000, height: 1000 } as ImageBitmap, start: { zoom: 1.5, x: 0, y: 0 } });

  expect(result.current.view).toEqual({ zoom: 1.5, x: 0, y: 0 });
  expect(result.current.moved).toBe(false);
});
