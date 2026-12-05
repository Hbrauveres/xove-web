import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it, vi } from "vitest";
import type { CropControls } from "../../types/crop.types";
import { ProfileBannerCrop } from "./profile-banner-crop.component";

it("hands the cover's drags, keys and wheel to the crop", () => {
  const crop = {
    view: { zoom: 1, x: 0, y: 0 },
    zoom: vi.fn(),
    onPointerDown: vi.fn(),
    onPointerMove: vi.fn(),
    onPointerUp: vi.fn(),
    onWheel: vi.fn(),
    onKeyDown: vi.fn(),
  } satisfies CropControls;
  render(<ProfileBannerCrop canvas={createRef()} crop={crop} />);
  const cover = screen.getByLabelText(/Drag to place/);
  fireEvent.pointerDown(cover);
  fireEvent.wheel(cover);
  fireEvent.keyDown(cover, { key: "ArrowLeft" });
  expect(crop.onPointerDown).toHaveBeenCalled();
  expect(crop.onWheel).toHaveBeenCalled();
  expect(crop.onKeyDown).toHaveBeenCalled();
});
