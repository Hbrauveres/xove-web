import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TOAST_MS, toastStore } from "@shared/stores/toast-store";
import { FADE_MS } from "../constants/toast.constants";
import { useShownMessage } from "./use-shown-message.hook";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it("keeps the last message drawn while it fades, then lets it go", () => {
  const { result } = renderHook(() => useShownMessage());

  act(() => toastStore.show("Copied"));
  expect(result.current.shown?.text).toBe("Copied");
  act(() => vi.advanceTimersByTime(TOAST_MS));
  expect(result.current.message).toBeNull();
  expect(result.current.shown?.text).toBe("Copied");
  act(() => vi.advanceTimersByTime(FADE_MS));
  expect(result.current.shown).toBeNull();
});
