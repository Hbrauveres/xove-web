import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { installFakeApi } from "../../../../../testing/fakes/api.fake";
import { aRecentImage } from "../../../../../testing/factories/recent-image.factory";
import { useBannerEditor } from "./use-banner-editor.hook";

/** The banner editor's state over a fake API with a banner in use, shown. */
async function opened() {
  installFakeApi().originals.banner = [aRecentImage({ code: "BANNER01", inUse: true })];
  vi.spyOn(imageService, "load").mockResolvedValue({ width: 3000, height: 1000, close: () => {} } as ImageBitmap);
  const calls = { onSave: vi.fn(), onRemove: vi.fn().mockResolvedValue(undefined), onClose: vi.fn() };
  const hook = renderHook(() =>
    useBannerEditor({ source: { banner: "/b", shows: "image", code: "K7Q4M2XP", hue: 270 }, ...calls }),
  );
  await waitFor(() => expect(hook.result.current.image.photo).not.toBeNull());
  return { ...calls, hook };
}

it("Cancel closes only the question while it's open, then the editor", async () => {
  const { hook, onClose } = await opened();

  act(() => hook.result.current.removal.ask());
  act(() => hook.result.current.cancel());
  expect(hook.result.current.removal.asking).toBe(false);
  expect(onClose).not.toHaveBeenCalled();
  act(() => hook.result.current.cancel());

  expect(onClose).toHaveBeenCalled();
});

it("can't save before anything changed, nor on Image once its photo is removed", async () => {
  const { hook } = await opened();
  expect(hook.result.current.canSave).toBe(false);
  act(() => hook.result.current.edit.tab("colours"));
  expect(hook.result.current.canSave).toBe(true);
  act(() => hook.result.current.edit.tab("image"));

  await act(() => hook.result.current.removal.remove());

  expect(hook.result.current.canSave).toBe(false);
});
