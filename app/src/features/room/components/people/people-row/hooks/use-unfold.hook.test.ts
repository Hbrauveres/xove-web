import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { onFakeClock } from "@testing/factories/clock.factory";
import { UNFOLD } from "../constants/unfold.constants";
import { useUnfold } from "./use-unfold.hook";

const UNFOLD_STEPS = ["out", "blank", "glide", "in", "idle"];

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup() {
  onFakeClock();
  const holder = { current: document.createElement("div") };
  const onFolded = vi.fn();
  const hook = renderHook(({ open }) => useUnfold(open, holder, onFolded), { initialProps: { open: false } });
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  /** Every step's timer starts after the one before: run them all. */
  const settle = () => UNFOLD_STEPS.forEach(() => act(() => vi.runOnlyPendingTimers()));
  return { hook, onFolded, wait, settle };
}

describe("unfolding a row", () => {
  it("rests as a row, then runs its steps into the card", () => {
    const { hook, wait } = setup();
    expect(hook.result.current).toEqual({ shown: "row", phase: "idle" });
    hook.rerender({ open: true });
    expect(hook.result.current).toEqual({ shown: "row", phase: "out" });
    wait(UNFOLD.out);
    expect(hook.result.current).toEqual({ shown: "row", phase: "blank" });
    wait(UNFOLD.blank);
    expect(hook.result.current).toEqual({ shown: "card", phase: "glide" });
    wait(UNFOLD.grow);
    expect(hook.result.current.phase).toBe("in");
    wait(UNFOLD.inCard);
    expect(hook.result.current).toEqual({ shown: "card", phase: "idle" });
  });

  it("says when it's folded back into its row, and only then", () => {
    const { hook, onFolded, wait, settle } = setup();
    hook.rerender({ open: true });
    settle();
    hook.rerender({ open: false });
    wait(UNFOLD.out);
    wait(UNFOLD.blank);
    wait(UNFOLD.shrink);
    expect(onFolded).not.toHaveBeenCalled();
    wait(UNFOLD.inRow);
    expect(hook.result.current).toEqual({ shown: "row", phase: "idle" });
    expect(onFolded).toHaveBeenCalledTimes(1);
  });

  it("says it once per fold, even with a new callback every render", () => {
    onFakeClock();
    const told = vi.fn();
    const holder = { current: document.createElement("div") };
    const hook = renderHook(({ open }) => useUnfold(open, holder, () => told()), { initialProps: { open: false } });
    hook.rerender({ open: true });
    UNFOLD_STEPS.forEach(() => act(() => vi.runOnlyPendingTimers()));
    hook.rerender({ open: false });
    UNFOLD_STEPS.forEach(() => act(() => vi.runOnlyPendingTimers()));
    hook.rerender({ open: false });
    hook.rerender({ open: false });
    expect(told).toHaveBeenCalledTimes(1);
  });

  it("goes through the same steps at once when motion is reduced", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce") }));
    const { hook } = setup();
    hook.rerender({ open: true });
    UNFOLD_STEPS.forEach(() => act(() => vi.runOnlyPendingTimers()));
    expect(hook.result.current).toEqual({ shown: "card", phase: "idle" });
  });
});
