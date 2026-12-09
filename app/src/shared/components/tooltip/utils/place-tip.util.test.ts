import { expect, it } from "vitest";
import { placeTip } from "./place-tip.util";

const control = (left: number, top: number) => new DOMRect(left, top, 40, 40);

it("sits above its control, centred, its arrow on the control's middle", () => {
  expect(placeTip(control(500, 500), { width: 100, height: 20 }, 1920)).toEqual({
    left: 470,
    top: 470,
    at: "above",
    arrow: 50,
  });
});

it("stays within the window, and goes below where there's no room above, its arrow still on the control", () => {
  expect(placeTip(control(0, 5), { width: 100, height: 20 }, 1920)).toEqual({
    left: 8,
    top: 55,
    at: "below",
    arrow: 12,
  });
  const wide = 1920;
  const atTheEdge = placeTip(control(1880, 500), { width: 100, height: 20 }, wide);
  expect(atTheEdge.left).toBe(1812);
  expect(atTheEdge.arrow).toBe(88);
});

it("keeps its arrow off its rounded corners", () => {
  expect(placeTip(new DOMRect(0, 500, 4, 40), { width: 100, height: 20 }, 1920).arrow).toBe(12);
});

it("sits as close as it's told", () => {
  expect(placeTip(control(500, 500), { width: 100, height: 20 }, 1920, { gap: 8 }).top).toBe(472);
});

it("beside: right of its control, centred on it, or left of it where the window has no room", () => {
  expect(placeTip(control(500, 500), { width: 100, height: 20 }, 1920, { side: "beside" })).toEqual({
    left: 550,
    top: 510,
    at: "right",
    arrow: 10,
  });
  expect(placeTip(control(1800, 500), { width: 100, height: 20 }, 1920, { side: "beside" })).toMatchObject({
    left: 1690,
    at: "left",
  });
});

it("grows its gaps with the room's scale: 10 px above at 1×, 20 at 2×", () => {
  expect(placeTip(control(500, 500), { width: 100, height: 20 }, 1920, { scale: 2 })).toMatchObject({
    top: 460,
    at: "above",
  });
  expect(placeTip(control(0, 500), { width: 100, height: 20 }, 1920, { scale: 2 }).left).toBe(16);
});
