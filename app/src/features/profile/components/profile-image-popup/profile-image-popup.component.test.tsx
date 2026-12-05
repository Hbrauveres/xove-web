import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { ProfileImagePopup } from "./profile-image-popup.component";

const aPhoto = () => ({ width: 600, height: 600, close: () => {} }) as ImageBitmap;
const png = () => new File([new Uint8Array(8)], "me.png", { type: "image/png" });
const popup = (props: Partial<Parameters<typeof ProfileImagePopup>[0]> = {}) => {
  const calls = {
    onUpload: vi.fn().mockResolvedValue(undefined),
    onRemove: vi.fn().mockResolvedValue(undefined),
    onClose: vi.fn(),
  };
  render(<ProfileImagePopup kind="picture" preview={<span>H</span>} set {...calls} {...props} />);
  return calls;
};

afterEach(() => vi.restoreAllMocks());

it("shows the image with its acts; Remove only when one was chosen", () => {
  popup({ set: false });
  const dialog = screen.getByRole("dialog", { name: "Your picture" });
  expect(dialog).toHaveTextContent("H");
  expect(screen.getByRole("button", { name: "Choose a new picture" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Remove picture" })).not.toBeInTheDocument();
});

it("crops the chosen file in the same popup, and saves it", async () => {
  vi.spyOn(imageService, "open").mockResolvedValue(aPhoto());
  const kept = new Blob();
  vi.spyOn(imageService, "crop").mockResolvedValue(kept);
  const { onUpload, onClose } = popup();

  await userEvent.upload(screen.getByLabelText("Choose a picture"), png());
  expect(screen.getByLabelText(/Drag to place/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(onUpload).toHaveBeenCalledWith("picture", kept);
  expect(onClose).toHaveBeenCalled();
});

it("asks before removing: Keep leaves it, Remove removes it", async () => {
  const { onRemove } = popup({ kind: "banner" });

  await userEvent.click(screen.getByRole("button", { name: "Remove banner" }));
  expect(screen.getByText("Remove your banner?")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Keep" }));
  expect(onRemove).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Choose a new banner" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Remove banner" }));
  await userEvent.click(screen.getByRole("button", { name: "Remove" }));
  expect(onRemove).toHaveBeenCalledWith("banner");
});

it("crops and saves a banner the same way", async () => {
  vi.spyOn(imageService, "open").mockResolvedValue(aPhoto());
  const kept = new Blob();
  vi.spyOn(imageService, "crop").mockResolvedValue(kept);
  const { onUpload, onClose } = popup({ kind: "banner", set: false });

  await userEvent.upload(screen.getByLabelText("Choose a banner"), png());
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(onUpload).toHaveBeenCalledWith("banner", kept);
  expect(onClose).toHaveBeenCalled();
});

it("Escape goes back one step: the crop to the image, the question to Keep, the image closes", async () => {
  vi.spyOn(imageService, "open").mockResolvedValue(aPhoto());
  const { onUpload, onRemove, onClose } = popup();
  const escape = () => fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));

  await userEvent.upload(screen.getByLabelText("Choose a picture"), png());
  escape();
  expect(screen.queryByLabelText(/Drag to place/)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Choose a new picture" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Remove picture" }));
  escape();
  expect(screen.queryByText("Remove your picture?")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Remove picture" })).toBeInTheDocument();
  expect(onClose).not.toHaveBeenCalled();

  escape();
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onUpload).not.toHaveBeenCalled();
  expect(onRemove).not.toHaveBeenCalled();
});

it("Escape does nothing while saving: the popup stays on its crop", async () => {
  vi.spyOn(imageService, "open").mockResolvedValue(aPhoto());
  vi.spyOn(imageService, "crop").mockResolvedValue(new Blob());
  const { onClose } = popup({ onUpload: vi.fn(() => new Promise<void>(() => {})) });

  await userEvent.upload(screen.getByLabelText("Choose a picture"), png());
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
  fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));

  expect(screen.getByLabelText(/Drag to place/)).toBeInTheDocument();
  expect(onClose).not.toHaveBeenCalled();
});
