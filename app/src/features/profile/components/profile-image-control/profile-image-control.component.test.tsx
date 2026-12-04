import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { IMAGE_REFUSED, imageService, ImageRefused } from "@services/image-service";
import { toastStore } from "@shared/stores/toast-store";
import { ProfileImageControl } from "./profile-image-control.component";

const photo = { width: 600, height: 600, close: () => {} } as ImageBitmap;
const png = () => new File([new Uint8Array(8)], "me.png", { type: "image/png" });

afterEach(() => vi.restoreAllMocks());

it("opens the chosen file in the crop, and saves the crop at once", async () => {
  vi.spyOn(imageService, "open").mockResolvedValue(photo);
  const kept = new Blob();
  vi.spyOn(imageService, "crop").mockResolvedValue(kept);
  const onUpload = vi.fn().mockResolvedValue(undefined);
  render(<ProfileImageControl kind="picture" set={false} onUpload={onUpload} onRemove={vi.fn()} />);

  await userEvent.upload(screen.getByLabelText("Choose a picture"), png());
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(onUpload).toHaveBeenCalledWith("picture", kept);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("says a refused file in the toast, with no crop", async () => {
  vi.spyOn(imageService, "open").mockRejectedValue(new ImageRefused());
  const show = vi.spyOn(toastStore, "show");
  render(<ProfileImageControl kind="banner" set onUpload={vi.fn()} onRemove={vi.fn()} />);

  await userEvent.upload(screen.getByLabelText("Choose a banner"), png());

  expect(show).toHaveBeenCalledWith(IMAGE_REFUSED);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("removes only one that's set", async () => {
  const onRemove = vi.fn().mockResolvedValue(undefined);
  const { rerender } = render(<ProfileImageControl kind="banner" set={false} onUpload={vi.fn()} onRemove={onRemove} />);
  expect(screen.queryByRole("button", { name: "Remove banner" })).not.toBeInTheDocument();

  rerender(<ProfileImageControl kind="banner" set onUpload={vi.fn()} onRemove={onRemove} />);
  await userEvent.click(screen.getByRole("button", { name: "Remove banner" }));

  expect(onRemove).toHaveBeenCalledWith("banner");
});
