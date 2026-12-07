import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { imageService } from "@services/image-service";
import { toastStore } from "@shared/stores/toast-store";
import { installFakeApi } from "../../../../../testing/fakes/api.fake";
import { aRecentImage } from "../../../../../testing/factories/recent-image.factory";
import { usePictureEditor } from "./use-picture-editor.hook";

/** The hook over a fake API with my picture in use, each original loading as a photo. */
async function opened(calls: Partial<Parameters<typeof usePictureEditor>[0]> = {}) {
  const server = installFakeApi();
  server.originals.picture = [aRecentImage({ code: "INUSE001", inUse: true })];
  vi.spyOn(imageService, "load").mockResolvedValue({ width: 1200, height: 800, close: () => {} } as ImageBitmap);
  const all = {
    onSave: vi.fn().mockResolvedValue(undefined),
    onRemove: vi.fn().mockResolvedValue(undefined),
    onClose: vi.fn(),
    ...calls,
  };
  const hook = renderHook(() => usePictureEditor(all));
  await waitFor(() => expect(hook.result.current.editor.photo).not.toBeNull());
  return { ...all, hook };
}

it("a refused save is said in the toast, and the editor stays", async () => {
  const show = vi.spyOn(toastStore, "show");
  const { hook, onClose } = await opened({ onSave: vi.fn().mockRejectedValue(new Error("No such image")) });

  await act(() => hook.result.current.save());

  expect(show).toHaveBeenCalledWith("No such image");
  expect(onClose).not.toHaveBeenCalled();
  expect(hook.result.current.busy).toBe(false);
});

it("Cancel closes only the question while it's open, then the editor", async () => {
  const { hook, onClose } = await opened();

  act(() => hook.result.current.removal.ask());
  act(() => hook.result.current.cancel());
  expect(hook.result.current.removal.asking).toBe(false);
  expect(onClose).not.toHaveBeenCalled();
  act(() => hook.result.current.cancel());
  expect(onClose).toHaveBeenCalled();
});

it("Cancel waits while a removal is under way", async () => {
  let finish = () => {};
  const { hook, onClose } = await opened({ onRemove: () => new Promise<void>((done) => (finish = done)) });

  let removing: Promise<void> = Promise.resolve();
  act(() => {
    removing = hook.result.current.removal.remove();
  });
  act(() => hook.result.current.cancel());
  expect(onClose).not.toHaveBeenCalled();
  await act(async () => {
    finish();
    await removing;
  });
  expect(hook.result.current.editor.photo).toBeNull();
});
