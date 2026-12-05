import { expect, it } from "vitest";
import { percent, shareOf, wholePercent } from "./percent.util";

it("writes a share as whole percent, for CSS and for screen readers", () => {
  expect(percent(0.426)).toBe("43%");
  expect(wholePercent(1)).toBe(100);
});

it("reads a slider's whole percent back as a share", () => {
  expect(shareOf("42")).toBe(0.42);
});
