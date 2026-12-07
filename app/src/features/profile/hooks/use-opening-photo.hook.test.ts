import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { aRecentImage } from "../../../testing/factories/recent-image.factory";
import { useOpeningPhoto } from "./use-opening-photo.hook";

const bitmap = () => ({ width: 1200, height: 800, close: () => {} }) as ImageBitmap;

it("shows the image in use once it's loaded, then is settled", async () => {
  vi.spyOn(imageService, "load").mockResolvedValue(bitmap());
  const show = vi.fn();
  const inUse = aRecentImage({ code: "INUSE001", inUse: true });

  const { result } = renderHook(() => useOpeningPhoto(inUse, "picture", show));

  await waitFor(() => expect(result.current.settled).toBe(true));
  expect(show).toHaveBeenCalledWith(expect.objectContaining({ from: { original: inUse } }));
});

it("never shows a late opening once the person acted, and is settled at once", async () => {
  let arrive: (b: ImageBitmap) => void = () => {};
  vi.spyOn(imageService, "load").mockReturnValue(new Promise((r) => (arrive = r)));
  const show = vi.fn();
  const { result } = renderHook(() => useOpeningPhoto(aRecentImage({ inUse: true }), "picture", show));

  act(() => result.current.actNow());
  await act(async () => arrive(bitmap()));

  expect(result.current.settled).toBe(true);
  expect(show).not.toHaveBeenCalled();
});

it("waits with nothing to open", () => {
  const load = vi.spyOn(imageService, "load");
  const { result } = renderHook(() => useOpeningPhoto(null, "banner", vi.fn()));

  expect(result.current.settled).toBe(false);
  expect(load).not.toHaveBeenCalled();
});
