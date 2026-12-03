import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { ProfileImageCrop } from "./profile-image-crop.component";

const photo = { width: 2000, height: 1000, close: () => {} } as ImageBitmap;

afterEach(() => vi.restoreAllMocks());

it("saves the picture's middle square at 512 × 512, untouched", async () => {
  const kept = new Blob();
  const crop = vi.spyOn(imageService, "crop").mockResolvedValue(kept);
  const onSave = vi.fn();
  render(<ProfileImageCrop kind="picture" image={photo} onCancel={() => {}} onSave={onSave} busy={false} />);

  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(crop).toHaveBeenCalledWith(photo, { x: 500, y: 0, width: 1000, height: 1000 }, { width: 512, height: 512 });
  expect(onSave).toHaveBeenCalledWith(kept);
});

it("moves the image with the arrow keys and zooms with the slider", async () => {
  const crop = vi.spyOn(imageService, "crop").mockResolvedValue(new Blob());
  render(<ProfileImageCrop kind="banner" image={photo} onCancel={() => {}} onSave={() => {}} busy={false} />);

  fireEvent.change(screen.getByRole("slider"), { target: { value: "2" } });
  fireEvent.keyDown(screen.getByLabelText(/Drag to place/), { key: "ArrowRight" });
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  const rect = crop.mock.calls[0]![1];
  expect(rect.width).toBe(1000);
  expect(rect.x).toBeLessThan(500);
});

it("is named for what it crops, and Cancel keeps nothing", async () => {
  const onCancel = vi.fn();
  render(<ProfileImageCrop kind="banner" image={photo} onCancel={onCancel} onSave={() => {}} busy={false} />);

  expect(screen.getByRole("dialog", { name: "Your banner" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalled();
});
