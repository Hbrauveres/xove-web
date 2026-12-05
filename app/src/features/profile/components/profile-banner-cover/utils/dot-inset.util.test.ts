import { expect, it } from "vitest";
import { insetPlace } from "./dot-inset.util";

const cover = { width: 400, height: 200 };

it("keeps a dot's centre half a dot in from every edge", () => {
  expect(insetPlace({ x: 0, y: 0 }, cover, 26)).toEqual({ x: 3.25, y: 6.5 });
  expect(insetPlace({ x: 100, y: 100 }, cover, 26)).toEqual({ x: 96.75, y: 93.5 });
});

it("leaves a place well inside as it is, and an unsized cover alone", () => {
  expect(insetPlace({ x: 40, y: 60 }, cover, 26)).toEqual({ x: 40, y: 60 });
  expect(insetPlace({ x: 0, y: 100 }, { width: 0, height: 0 }, 26)).toEqual({ x: 0, y: 100 });
});
