import { describe, expect, it } from "vitest";
import { UNFOLD } from "../constants/unfold.constants";
import { unfoldSteps } from "./unfold-steps.util";

describe("a row's change of shape", () => {
  it("opens in steps: the row fades, waits blank, grows into the card's shape, which then appears", () => {
    expect(unfoldSteps("row", "card", true)).toEqual([
      { phase: "out", shown: "row", ms: UNFOLD.out },
      { phase: "wait", shown: "row", ms: UNFOLD.blank },
      { phase: "glide", shown: "card", ms: UNFOLD.grow },
      { phase: "in", shown: "card", ms: UNFOLD.inCard },
      { phase: "idle", shown: "card", ms: 0 },
    ]);
  });

  it("folds without a wait: its words fade, its shape shrinks a little quicker, the row appears", () => {
    const steps = unfoldSteps("card", "row", true);
    expect(steps.map((s) => [s.phase, s.shown])).toEqual([
      ["out", "card"],
      ["glide", "row"],
      ["in", "row"],
      ["idle", "row"],
    ]);
    expect(steps[1]?.ms).toBe(UNFOLD.shrink);
  });

  it("keeps the steps' order without moving when motion is reduced", () => {
    expect(unfoldSteps("row", "card", false).every((s) => s.ms === 0)).toBe(true);
  });

  it("only appears again when asked back to the shape on screen", () => {
    expect(unfoldSteps("card", "card", true).map((s) => s.phase)).toEqual(["in", "idle"]);
  });
});
