import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { toastStore } from "@shared/stores/toast-store";
import { useImageRemoval } from "./use-image-removal.hook";

it("asks first; Keep leaves it; Remove removes it, then empties the editor", async () => {
  const onRemove = vi.fn().mockResolvedValue(undefined);
  const cleared = vi.fn().mockResolvedValue(undefined);
  const { result } = renderHook(() => useImageRemoval(onRemove, cleared));

  act(() => result.current.ask());
  expect(result.current.asking).toBe(true);
  act(() => result.current.keep());
  expect(result.current.asking).toBe(false);
  expect(onRemove).not.toHaveBeenCalled();
  act(() => result.current.ask());
  await act(() => result.current.remove());

  expect(onRemove).toHaveBeenCalled();
  expect(cleared).toHaveBeenCalled();
  expect(result.current.asking).toBe(false);
});

it("says a failure in the toast, and keeps the image", async () => {
  const show = vi.spyOn(toastStore, "show");
  const cleared = vi.fn();
  const { result } = renderHook(() => useImageRemoval(vi.fn().mockRejectedValue(new Error("Offline")), cleared));

  await act(() => result.current.remove());

  expect(show).toHaveBeenCalledWith("Offline");
  expect(cleared).not.toHaveBeenCalled();
  expect(result.current.removing).toBe(false);
});
