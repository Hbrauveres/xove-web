import { expect, it } from "vitest";
import { counterText } from "./counter-text.util";

const field = { label: "Name", value: "Ana", onChange: () => {} };

it("counts the value toward its limit, or what it's told to count", () => {
  expect(counterText({ ...field, maxLength: 10 })).toBe("3/10");
  expect(counterText({ ...field, limit: 32, count: 2 })).toBe("2/32");
});

it("has none without a limit", () => {
  expect(counterText(field)).toBeNull();
});
