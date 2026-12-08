import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { onFakeClock } from "@testing/factories/clock.factory";
import { DRAWER_MS } from "../constants/room-people.constants";
import { useDrawerPresence } from "./use-drawer-presence.hook";

afterEach(() => vi.useRealTimers());

describe("the drawer's presence in the page", () => {
  it("is absent while folded, there as soon as it opens", () => {
    onFakeClock();
    const { result, rerender } = renderHook(({ open }) => useDrawerPresence(open), { initialProps: { open: false } });
    expect(result.current).toBe(false);
    rerender({ open: true });
    expect(result.current).toBe(true);
  });

  it("stays through its fold, then leaves the page", () => {
    onFakeClock();
    const { result, rerender } = renderHook(({ open }) => useDrawerPresence(open), { initialProps: { open: true } });
    rerender({ open: false });
    act(() => vi.advanceTimersByTime(DRAWER_MS - 1));
    expect(result.current).toBe(true);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(false);
  });
});
