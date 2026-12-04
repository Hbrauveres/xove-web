import { expect, it } from "vitest";
import { noneFound } from "./search-message.util";

it("says a code has 8 characters for part of one, and no one has the name otherwise", () => {
  expect(noneFound("K7Q4")).toBe('No one called "K7Q4". A code has 8 characters.');
  expect(noneFound("zz")).toBe('No one called "zz" or with that code.');
});
