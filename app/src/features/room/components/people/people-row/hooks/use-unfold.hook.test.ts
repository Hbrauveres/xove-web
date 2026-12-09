import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { onFakeClock } from "@testing/factories/clock.factory";
import { UNFOLD } from "../constants/unfold.constants";
import { useUnfold } from "./use-unfold.hook";

const UNFOLD_STEPS = ["out", "wait", "glide", "in", "idle"];

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup(ready = true) {
  onFakeClock();
  const holder = { current: document.createElement("div") };
  const onFolded = vi.fn();
  const hook = renderHook(({ open, ready }) => useUnfold(open, holder, onFolded, ready), {
    initialProps: { open: false, ready },
  });
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  /** Every step's timer starts after the one before: run them all. */
  const settle = () => UNFOLD_STEPS.forEach(() => act(() => vi.runOnlyPendingTimers()));
  return { hook, onFolded, wait, settle };
}

describe("unfolding a row", () => {
  it("waits blank at the row until the card is ready, however long, then grows", () => {
    const { hook, wait } = setup(false);
    hook.rerender({ open: true, ready: false });
    wait(UNFOLD.out);
    wait(UNFOLD.blank * 20);
    expect(hook.result.current).toEqual({ shown: "row", phase: "wait" });
    hook.rerender({ open: true, ready: true });
    act(() => vi.advanceTimersByTime(0));
    expect(hook.result.current).toEqual({ shown: "card", phase: "glide" });
  });

  it("says it's folded when asked back while it still waits as a row", () => {
    const { hook, onFolded, settle } = setup(false);
    hook.rerender({ open: true, ready: false });
    act(() => vi.advanceTimersByTime(UNFOLD.out));
    expect(hook.result.current.phase).toBe("wait");
    hook.rerender({ open: false, ready: false });
    settle();
    expect(hook.result.current).toEqual({ shown: "row", phase: "idle" });
    expect(onFolded).toHaveBeenCalledTimes(1);
  });

  it("waits at least a moment even when the card is ready at once", () => {
    const { hook, wait } = setup();
    hook.rerender({ open: true, ready: true });
    wait(UNFOLD.out);
    wait(UNFOLD.blank - 1);
    expect(hook.result.current.phase).toBe("wait");
    act(() => vi.advanceTimersByTime(1));
    expect(hook.result.current.phase).toBe("glide");
  });

  it("rests as a row, then runs its steps into the card", () => {
    const { hook, wait } = setup();
    expect(hook.result.current).toEqual({ shown: "row", phase: "idle" });
    hook.rerender({ open: true, ready: true });
    expect(hook.result.current).toEqual({ shown: "row", phase: "out" });
    wait(UNFOLD.out);
    expect(hook.result.current).toEqual({ shown: "row", phase: "wait" });
    wait(UNFOLD.blank);
    expect(hook.result.current).toEqual({ shown: "card", phase: "glide" });
    wait(UNFOLD.grow);
    expect(hook.result.current.phase).toBe("in");
    wait(UNFOLD.inCard);
    expect(hook.result.current).toEqual({ shown: "card", phase: "idle" });
  });

  it("says when it's folded back into its row, and only then", () => {
    const { hook, onFolded, wait, settle } = setup();
    hook.rerender({ open: true, ready: true });
    settle();
    hook.rerender({ open: false, ready: true });
    wait(UNFOLD.out);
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
    const hook = renderHook(
      ({ open }: { open: boolean; ready?: boolean }) => useUnfold(open, holder, () => told(), true),
      {
        initialProps: { open: false } as { open: boolean; ready?: boolean },
      },
    );
    hook.rerender({ open: true, ready: true });
    UNFOLD_STEPS.forEach(() => act(() => vi.runOnlyPendingTimers()));
    hook.rerender({ open: false, ready: true });
    UNFOLD_STEPS.forEach(() => act(() => vi.runOnlyPendingTimers()));
    hook.rerender({ open: false, ready: true });
    hook.rerender({ open: false, ready: true });
    expect(told).toHaveBeenCalledTimes(1);
  });

  it("goes through the same steps at once when motion is reduced", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce") }));
    const { hook } = setup();
    hook.rerender({ open: true, ready: true });
    UNFOLD_STEPS.forEach(() => act(() => vi.runOnlyPendingTimers()));
    expect(hook.result.current).toEqual({ shown: "card", phase: "idle" });
  });
});
