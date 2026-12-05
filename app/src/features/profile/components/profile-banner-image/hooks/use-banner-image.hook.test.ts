import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { toastStore } from "@shared/stores/toast-store";
import { useBannerImage } from "./use-banner-image.hook";

describe("the Image tab's steps", () => {
  it("opens a chosen file for its crop, then goes back to the picture", async () => {
    const bitmap = { width: 1500, height: 500 } as ImageBitmap;
    vi.spyOn(imageService, "open").mockResolvedValue(bitmap);
    const onCropping = vi.fn();
    const { result } = renderHook(() => useBannerImage(onCropping));
    await act(() => result.current.choose(new File(["x"], "wide.png", { type: "image/png" })));
    expect(result.current.image).toBe(bitmap);
    act(() => result.current.done());
    expect(result.current.image).toBeNull();
    expect(onCropping.mock.calls).toEqual([[true], [false]]);
  });

  it("says why a file is refused, and stays on the picture", async () => {
    vi.spyOn(imageService, "open").mockRejectedValue(new Error("That isn't a PNG, JPEG or WebP image."));
    const show = vi.spyOn(toastStore, "show");
    const onCropping = vi.fn();
    const { result } = renderHook(() => useBannerImage(onCropping));
    await act(() => result.current.choose(new File(["x"], "a.txt")));
    expect(show).toHaveBeenCalledWith("That isn't a PNG, JPEG or WebP image.");
    expect(result.current.image).toBeNull();
    expect(onCropping).not.toHaveBeenCalled();
  });
});
