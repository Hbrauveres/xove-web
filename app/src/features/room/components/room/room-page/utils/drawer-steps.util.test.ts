import { expect, it } from "vitest";
import { drawerSteps } from "./drawer-steps.util";

const names = (from: Parameters<typeof drawerSteps>[0], open: boolean) =>
  drawerSteps(from, open, true).map((s) => s.step);

it("opens: the stage slides, the drawer unrolls, its content appears, at their times", () => {
  expect(drawerSteps("folded", true, true)).toEqual([
    { step: "slide", ms: 220 },
    { step: "unroll", ms: 260 },
    { step: "appear", ms: 120 },
    { step: "open", ms: 0 },
  ]);
});

it("folds the other way round: the content fades, it rolls up, the stage slides back", () => {
  expect(names("open", false)).toEqual(["fade", "rollUp", "return", "folded"]);
});

it("turned back midway, goes back from where it is", () => {
  expect(names("rollUp", true)).toEqual(["unroll", "appear", "open"]);
  expect(names("fade", true)).toEqual(["appear", "open"]);
  expect(names("return", true)).toEqual(["slide", "unroll", "appear", "open"]);
  expect(names("unroll", false)).toEqual(["rollUp", "return", "folded"]);
  expect(names("slide", false)).toEqual(["return", "folded"]);
});

it("asked where it's already going, carries on from where it is", () => {
  expect(names("appear", true)).toEqual(["appear", "open"]);
});

it("without motion keeps the steps and their order, each at once", () => {
  expect(drawerSteps("folded", true, false).map((s) => s.ms)).toEqual([0, 0, 0, 0]);
});
