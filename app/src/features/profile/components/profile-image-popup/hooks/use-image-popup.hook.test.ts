import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { IMAGE_REFUSED, imageService, ImageRefused } from "@services/image-service";
import { toastStore } from "@shared/stores/toast-store";
import { useImagePopup } from "./use-image-popup.hook";

const aPhoto = () => ({ width: 600, height: 600, close: () => {} }) as ImageBitmap;
const png = () => new File([new Uint8Array(8)], "me.png", { type: "image/png" });
const popup = (calls: Partial<Parameters<typeof useImagePopup>[0]> = {}) => {
  const all = {
    kind: "picture" as const,
    onUpload: vi.fn().mockResolvedValue(undefined),
    onRemove: vi.fn().mockResolvedValue(undefined),
    onClose: vi.fn(),
    ...calls,
  };
  return { ...all, hook: renderHook(() => useImagePopup(all)) };
};

afterEach(() => vi.restoreAllMocks());

it("a chosen file opens in the crop; Save uploads it and closes", async () => {
  const photo = aPhoto();
  vi.spyOn(imageService, "open").mockResolvedValue(photo);
  const kept = new Blob();
  const { hook, onUpload, onClose } = popup();

  await act(() => hook.result.current.choose(png()));
  expect(hook.result.current.step).toBe("crop");
  expect(hook.result.current.image).toBe(photo);
  await act(() => hook.result.current.save(kept));

  expect(onUpload).toHaveBeenCalledWith("picture", kept);
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("a refused file is said in the toast, and the popup stays on its image", async () => {
  vi.spyOn(imageService, "open").mockRejectedValue(new ImageRefused());
  const show = vi.spyOn(toastStore, "show");
  const { hook } = popup();

  await act(() => hook.result.current.choose(png()));

  expect(show).toHaveBeenCalledWith(IMAGE_REFUSED);
  expect(hook.result.current.step).toBe("look");
});

it("Remove asks first: Keep goes back, Remove removes and closes", async () => {
  const { hook, onRemove, onClose } = popup({ kind: "banner" });

  act(() => hook.result.current.ask());
  expect(hook.result.current.step).toBe("remove");
  act(() => hook.result.current.back());
  expect(hook.result.current.step).toBe("look");
  expect(onRemove).not.toHaveBeenCalled();

  act(() => hook.result.current.ask());
  await act(() => hook.result.current.remove());
  expect(onRemove).toHaveBeenCalledWith("banner");
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("a failed upload is said in the toast, and the crop stays open to try again", async () => {
  vi.spyOn(imageService, "open").mockResolvedValue(aPhoto());
  const show = vi.spyOn(toastStore, "show");
  const { hook, onClose } = popup({ onUpload: vi.fn().mockRejectedValue(new Error("Over 5 MB.")) });

  await act(() => hook.result.current.choose(png()));
  await act(() => hook.result.current.save(new Blob()));

  expect(show).toHaveBeenCalledWith("Over 5 MB.");
  expect(hook.result.current.step).toBe("crop");
  expect(hook.result.current.busy).toBe(false);
  expect(onClose).not.toHaveBeenCalled();
});
