import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useDrawerSteps } from "./use-drawer-steps.hook";

it("goes through the opening steps, each for its time, and stays open", () => {
  vi.useFakeTimers();
  const { result, rerender } = renderHook(({ open }) => useDrawerSteps(open), { initialProps: { open: false } });
  expect(result.current).toBe("folded");
  rerender({ open: true });
  expect(result.current).toBe("slide");
  act(() => vi.advanceTimersByTime(219));
  expect(result.current).toBe("slide");
  act(() => vi.advanceTimersByTime(1));
  expect(result.current).toBe("unroll");
  act(() => vi.advanceTimersByTime(260));
  expect(result.current).toBe("appear");
  act(() => vi.advanceTimersByTime(120));
  expect(result.current).toBe("open");
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current).toBe("open");
});

it("folding midway turns back from where it is", () => {
  vi.useFakeTimers();
  const { result, rerender } = renderHook(({ open }) => useDrawerSteps(open), { initialProps: { open: false } });
  rerender({ open: true });
  act(() => vi.advanceTimersByTime(300));
  expect(result.current).toBe("unroll");
  rerender({ open: false });
  expect(result.current).toBe("rollUp");
  act(() => vi.advanceTimersByTime(150));
  expect(result.current).toBe("return");
  act(() => vi.advanceTimersByTime(220));
  expect(result.current).toBe("folded");
});
