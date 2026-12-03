import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { toastStore } from "@shared/stores/toast-store";
import { useCopy } from "./use-copy.hook";

it("copies the text and says what was copied", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  const { result } = renderHook(() => useCopy());

  await act(() => result.current("K7Q4-M2XP", "Copied Marina's code K7Q4-M2XP"));

  expect(writeText).toHaveBeenCalledWith("K7Q4-M2XP");
  expect(toastStore.current()?.text).toBe("Copied Marina's code K7Q4-M2XP");
});

it("says so when the browser refuses to copy", async () => {
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: vi.fn().mockRejectedValue(new Error("no")) } });
  const { result } = renderHook(() => useCopy());

  await act(() => result.current("K7Q4-M2XP", "Copied"));

  expect(toastStore.current()?.text).toBe("Couldn't copy. Try again.");
});
