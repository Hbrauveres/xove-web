import { describe, expect, it } from "vitest";
import { CAP, ICON_SPACING, OPTICAL, STROKE } from "../constants/mark.constants";
import { entryMark, iconMark, wordMark } from "./mark.util";

/** The item at `i`, failing the test where there is none. */
function nth<T>(list: readonly T[], i: number): T {
  const item = list[i];
  if (item === undefined) throw new Error(`nothing at ${i}`);
  return item;
}

describe("the wordmark", () => {
  const w = wordMark();

  it("is X, O, V and E on one cap height, framed by four corners", () => {
    expect(w.letters.map((l) => l.letter)).toEqual(["X", "O", "V", "E"]);
    expect(w.corners).toHaveLength(4);
  });

  it("has only the top-right corner in red", () => {
    expect(w.corners.filter((c) => c.red).map((c) => c.at)).toEqual(["top-right"]);
  });

  it("draws the X with square ends that stay on the cap height", () => {
    const x = nth(w.letters, 0);
    for (const s of x.strokes) {
      expect(s.cap).toBe("butt");
      for (const [, y] of s.points) {
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(CAP);
      }
    }
  });

  it("makes the O a record button: a ring as thick as the letters, and a big dot", () => {
    expect(w.ring.width).toBe(STROKE);
    expect(w.ring.r + STROKE / 2).toBe(50);
    expect(w.dot.r).toBeCloseTo(29.4);
    expect(w.dot.cx).toBe(w.ring.cx);
  });

  it("frames the letters 28 apart, with every corner as slim as the letters", () => {
    const first = nth(w.letters, 0);
    expect(first.left - w.frame.left).toBe(28);
    expect(w.frame.top).toBe(-28);
    expect(w.frame.bottom).toBe(CAP + 28);
    for (const c of w.corners) expect(c.width).toBe(STROKE);
  });

  it("closes on the logo's left: the left corners stay, the word slides, the right corners meet the O", () => {
    const o = nth(w.letters, 1);
    expect(w.closed.dx.left).toBe(0);
    // The O slides to where the icon has it, next to the left corners that didn't move.
    expect(o.left + w.closed.textShift).toBe(w.frame.left + ICON_SPACING.left);
    expect(w.frame.right + w.closed.dx.right).toBe(o.left + w.closed.textShift + 100 + ICON_SPACING.right);
    expect(w.frame.top + w.closed.dy.top).toBe(-ICON_SPACING.top);
    expect(w.frame.bottom + w.closed.dy.bottom).toBe(100 + ICON_SPACING.bottom);
  });
});

describe("the icon", () => {
  const i = iconMark();

  it("is the record O alone in the same corners, the top-right one red", () => {
    expect(i.corners).toHaveLength(4);
    expect(i.corners.filter((c) => c.red).map((c) => c.at)).toEqual(["top-right"]);
    expect(i.ring.width).toBe(STROKE);
  });

  it("keeps its own spacing around the O", () => {
    const oLeft = i.ring.cx - 50,
      oTop = i.ring.cy - 50;
    expect(oLeft - i.frame.left).toBe(ICON_SPACING.left);
    expect(i.frame.right - (oLeft + 100)).toBe(ICON_SPACING.right);
    expect(oTop - i.frame.top).toBe(ICON_SPACING.top);
    expect(i.frame.bottom - (oTop + 100)).toBe(ICON_SPACING.bottom);
  });
});

describe("the icon at each size", () => {
  const outer = (i: ReturnType<typeof iconMark>) => {
    const w = nth(i.corners, 0).width;
    return [i.frame.left - w / 2, i.frame.right + w / 2, i.frame.top - w / 2, i.frame.bottom + w / 2];
  };
  const fill = (i: ReturnType<typeof iconMark>) => (nth(outer(i), 3) - nth(outer(i), 2)) / i.viewBox.height;

  it("draws large slim with room to breathe, small and tiny heavier and fuller", () => {
    const [large, small, tiny] = [iconMark("large"), iconMark("small"), iconMark("tiny")];
    expect([large, small, tiny].map((i) => nth(i.corners, 0).width)).toEqual([10, 12, 16]);
    expect(fill(large)).toBeCloseTo(0.7, 2);
    expect(fill(small)).toBeCloseTo(0.84, 2);
    expect(fill(tiny)).toBeCloseTo(1, 2);
    expect(tiny.dot.r).toBe(OPTICAL.tiny.dot);
  });

  it("keeps the same outer edges at every size: heavier strokes grow inward", () => {
    const edges = (["large", "small", "tiny"] as const).map((o) => outer(iconMark(o)));
    expect(edges[1]).toEqual(edges[0]);
    expect(edges[2]).toEqual(edges[0]);
  });

  it("crops every size to a square centred on the symbol", () => {
    for (const o of ["large", "small", "tiny"] as const) {
      const i = iconMark(o);
      expect(i.viewBox.width).toBe(i.viewBox.height);
      expect(i.viewBox.x + i.viewBox.width / 2).toBeCloseTo((nth(outer(i), 0) + nth(outer(i), 1)) / 2);
    }
  });
});

describe("the next version's symbol", () => {
  it("is its design's corners, 26 long from the frame's corners, the top right red", () => {
    const mark = entryMark();
    expect(mark.corners.map((c) => c.points)).toEqual([
      [
        [31, 5],
        [5, 5],
        [5, 31],
      ],
      [
        [31, 141],
        [5, 141],
        [5, 115],
      ],
      [
        [108, 141],
        [134, 141],
        [134, 115],
      ],
      [
        [108, 5],
        [134, 5],
        [134, 31],
      ],
    ]);
    expect(mark.corners.filter((c) => c.red).map((c) => c.at)).toEqual(["top-right"]);
  });
});
