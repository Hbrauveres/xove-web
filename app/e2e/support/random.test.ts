import { afterEach, expect, it } from "vitest";
import { RANDOM_SEED, seedRandom } from "./random.ts";

const real = Math.random;
afterEach(() => {
  Math.random = real;
});

const draws = (n: number) => Array.from({ length: n }, () => Math.random());

it("gives the same draws from the same seed, so a roll on the page is the same every run", () => {
  seedRandom(RANDOM_SEED);
  const first = draws(5);
  seedRandom(RANDOM_SEED);
  expect(draws(5)).toEqual(first);
});

it("still draws numbers spread between 0 and 1, each different", () => {
  seedRandom(RANDOM_SEED);
  const many = draws(1000);
  expect(many.every((n) => n >= 0 && n < 1)).toBe(true);
  expect(new Set(many).size).toBe(1000);
  expect(many.filter((n) => n < 0.5).length).toBeGreaterThan(400);
  expect(many.filter((n) => n < 0.5).length).toBeLessThan(600);
});
