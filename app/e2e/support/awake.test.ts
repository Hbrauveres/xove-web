import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { holdAwake, letGo, nudge } from "./awake.ts";

/** Stages with their controls as given, counting the pointer moves each one is sent. */
function stages(...states: string[]) {
  const moves = states.map(() => 0);
  const els = states.map((state, i) => {
    const el = document.createElement("div");
    el.setAttribute("data-chrome", state);
    el.addEventListener("pointermove", () => moves[i]!++);
    return el;
  });
  return { els, moves };
}

describe("keeping the stage's controls awake", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    (globalThis as { __xoveNudge?: unknown }).__xoveNudge = nudge;
    // jsdom lays nothing out: nothing is under the pointer unless a test says so.
    document.elementFromPoint = () => null;
  });
  afterEach(() => {
    letGo();
    delete (globalThis as { __xovePointer?: unknown }).__xovePointer;
    delete (document as { elementFromPoint?: unknown }).elementFromPoint;
    vi.useRealTimers();
  });

  it("sends the shown controls a pointer move every second while held, and once more at the end", () => {
    const { els, moves } = stages("shown", "hidden");
    holdAwake(els, 1_000);
    vi.advanceTimersByTime(3_000);
    expect(moves).toEqual([3, 0]);
    expect(letGo()).toBe(true);
    expect(moves).toEqual([4, 0]);
    vi.advanceTimersByTime(3_000);
    expect(moves).toEqual([4, 0]);
  });

  it("says when controls shown at the start faded anyway, and doesn't wake them", () => {
    const { els, moves } = stages("shown");
    holdAwake(els, 1_000);
    els[0]!.setAttribute("data-chrome", "hidden");
    expect(letGo()).toBe(false);
    expect(moves).toEqual([0]);
  });

  it("holds once at a time: a new hold replaces the last", () => {
    const first = stages("shown");
    const second = stages("shown");
    holdAwake(first.els, 1_000);
    holdAwake(second.els, 1_000);
    vi.advanceTimersByTime(2_000);
    expect(first.moves).toEqual([0]);
    expect(second.moves).toEqual([2]);
  });

  it("sends the move where the pointer last was, to what's under it", () => {
    const { els } = stages("shown");
    const under = document.createElement("button");
    document.body.append(under);
    const seen: [number, number][] = [];
    under.addEventListener("pointermove", (e) => seen.push([e.clientX, e.clientY]));
    (globalThis as { __xovePointer?: unknown }).__xovePointer = { x: 40, y: 30 };
    const from = vi.fn(() => under);
    document.elementFromPoint = from;
    holdAwake(els, 1_000);
    vi.advanceTimersByTime(1_000);
    expect(from).toHaveBeenCalledWith(40, 30);
    expect(seen).toEqual([[40, 30]]);
    under.remove();
  });
});
