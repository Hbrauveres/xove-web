import { act, renderHook } from "@testing-library/react";
import type { KeyboardEvent, PointerEvent } from "react";
import { expect, it, vi } from "vitest";
import { CROP_SIZE, CROP_START, STAGE_SIZE } from "../constants/crop.constants";
import type { CropView } from "../types/crop.types";
import { usePhotoDrag } from "./use-photo-drag.hook";

// the picture's area shown at its drawn width: a page pixel is 512 / 380 of the frame's
const shown = { clientWidth: STAGE_SIZE.picture.width };
const perPixel = CROP_SIZE.picture.width / STAGE_SIZE.picture.kept;
const pointer = (clientX: number, clientY: number) =>
  ({ clientX, clientY, pointerId: 1, currentTarget: shown }) as unknown as PointerEvent<HTMLCanvasElement>;

/** The drag's changes applied to a view, as the photo hook would. */
function dragging() {
  const seen = { view: CROP_START };
  const change = (next: (v: CropView) => CropView) => {
    seen.view = next(seen.view);
  };
  return { seen, hook: renderHook(() => usePhotoDrag(change, "picture")) };
}

it("moves the photo as far as the pointer went, in the frame's pixels, until it's let go", () => {
  const { seen, hook } = dragging();

  act(() => hook.result.current.onPointerDown(pointer(100, 100)));
  act(() => hook.result.current.onPointerMove(pointer(110, 95)));
  act(() => hook.result.current.onPointerUp());
  act(() => hook.result.current.onPointerMove(pointer(300, 300)));

  expect(seen.view.x).toBeCloseTo(10 * perPixel);
  expect(seen.view.y).toBeCloseTo(-5 * perPixel);
});

it("moves with the arrow keys, and leaves other keys to the page", () => {
  const { seen, hook } = dragging();
  const key = (k: string) =>
    ({
      key: k,
      shiftKey: false,
      preventDefault: vi.fn(),
      currentTarget: shown,
    }) as unknown as KeyboardEvent<HTMLCanvasElement>;
  const other = key("a");

  act(() => hook.result.current.onKeyDown(other));
  expect(other.preventDefault).not.toHaveBeenCalled();
  act(() => hook.result.current.onKeyDown(key("ArrowRight")));
  expect(seen.view.x).toBeGreaterThan(0);
});
