import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { toastStore } from "@shared/stores/toast-store";
import { useCropStep } from "./use-crop-step.hook";

const png = () => new File(["x"], "wide.png", { type: "image/png" });

describe("the Image tab's crop step", () => {
  it("opens a chosen file, and keeps its crop with Use", async () => {
    const bitmap = { width: 1500, height: 500 } as ImageBitmap;
    vi.spyOn(imageService, "open").mockResolvedValue(bitmap);
    const onCrop = vi.fn();
    const { result } = renderHook(() => useCropStep(onCrop));
    await act(() => result.current.choose(png()));
    expect(result.current.image).toBe(bitmap);
    const kept = new Blob();
    const crop = vi.spyOn(imageService, "crop").mockResolvedValue(kept);
    await act(() => result.current.use());
    expect(crop).toHaveBeenCalledWith(bitmap, { x: 0, y: 0, width: 1500, height: 500 }, { width: 1500, height: 500 });
    expect(onCrop).toHaveBeenCalledWith(kept);
    expect(result.current.image).toBeNull();
  });

  it("drops the crop on back, keeping nothing", async () => {
    vi.spyOn(imageService, "open").mockResolvedValue({ width: 1500, height: 500 } as ImageBitmap);
    const onCrop = vi.fn();
    const { result } = renderHook(() => useCropStep(onCrop));
    await act(() => result.current.choose(png()));
    act(() => result.current.back());
    expect(result.current.image).toBeNull();
    expect(onCrop).not.toHaveBeenCalled();
  });

  it("says why a file is refused, and stays on the tab", async () => {
    vi.spyOn(imageService, "open").mockRejectedValue(new Error("That isn't a PNG, JPEG or WebP image."));
    const show = vi.spyOn(toastStore, "show");
    const { result } = renderHook(() => useCropStep(vi.fn()));
    await act(() => result.current.choose(png()));
    expect(show).toHaveBeenCalledWith("That isn't a PNG, JPEG or WebP image.");
    expect(result.current.image).toBeNull();
  });
});
