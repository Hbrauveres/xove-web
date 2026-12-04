import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { ProfileImageCrop } from "./profile-image-crop.component";
import type { CropHandle } from "../../types/crop-handle.types";

const photo = { width: 2000, height: 1000, close: () => {} } as ImageBitmap;

afterEach(() => vi.restoreAllMocks());

it("keeps the picture's middle square at 512 × 512, untouched", async () => {
  const kept = new Blob();
  const crop = vi.spyOn(imageService, "crop").mockResolvedValue(kept);
  const handle = createRef<CropHandle>();
  render(<ProfileImageCrop kind="picture" image={photo} ref={handle} />);

  await expect(handle.current?.crop()).resolves.toBe(kept);

  expect(crop).toHaveBeenCalledWith(photo, { x: 500, y: 0, width: 1000, height: 1000 }, { width: 512, height: 512 });
});

it("moves the image with the arrow keys and zooms with the slider", async () => {
  const crop = vi.spyOn(imageService, "crop").mockResolvedValue(new Blob());
  const handle = createRef<CropHandle>();
  render(<ProfileImageCrop kind="banner" image={photo} ref={handle} />);

  fireEvent.change(screen.getByRole("slider"), { target: { value: "2" } });
  fireEvent.keyDown(screen.getByLabelText(/Drag to place/), { key: "ArrowRight" });
  await handle.current?.crop();

  const rect = crop.mock.calls[0]![1];
  expect(rect.width).toBe(1000);
  expect(rect.x).toBeLessThan(500);
});
