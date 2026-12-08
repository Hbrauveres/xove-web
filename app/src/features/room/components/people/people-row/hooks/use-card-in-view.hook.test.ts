import { renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { Shape, UnfoldPhase } from "../types/unfold.types";
import { useCardInView } from "./use-card-in-view.hook";

/** A holder whose scrolling is recorded, through the steps given. */
function through(steps: [Shape, UnfoldPhase][]) {
  const into = vi.fn();
  const holder = { current: { scrollIntoView: into } as unknown as HTMLElement };
  const { rerender } = renderHook(({ shown, phase }) => useCardInView(holder, shown, phase), {
    initialProps: { shown: steps[0]![0], phase: steps[0]![1] },
  });
  for (const [shown, phase] of steps.slice(1)) rerender({ shown, phase });
  return into;
}

it("brings a card wholly into view once it has unfolded, not before", () => {
  const into = through([
    ["row", "idle"],
    ["row", "out"],
    ["row", "blank"],
    ["card", "glide"],
    ["card", "in"],
  ]);
  expect(into).not.toHaveBeenCalled();
  const done = through([
    ["card", "in"],
    ["card", "idle"],
  ]);
  expect(done).toHaveBeenCalledExactlyOnceWith({ block: "nearest" });
});

it("scrolls nothing while a card folds back into its row", () => {
  const into = through([
    ["row", "glide"],
    ["row", "in"],
    ["row", "idle"],
  ]);
  expect(into).not.toHaveBeenCalled();
});
