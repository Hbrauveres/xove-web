import { expect, it } from "vitest";
import { noneFound, searchHeading } from "./search-message.util";

const marina = { code: "K7Q4M2XP", name: "Marina", picture: null };

it("heads a code's result as the code, and a name's with how many", () => {
  expect(searchHeading("k7q4-m2xp", [marina])).toBe("Code");
  expect(searchHeading("mar ", [marina, marina])).toBe('2 people named "mar"');
  expect(searchHeading("marina", [marina])).toBe('1 person named "marina"');
  expect(searchHeading("marianas", [{ ...marina, name: "Marianas" }])).toBe('1 person named "marianas"');
});

it("says a code has 8 characters for part of one, and no one has the name otherwise", () => {
  expect(noneFound("K7Q4")).toBe('No one called "K7Q4". A code has 8 characters.');
  expect(noneFound("zz")).toBe('No one called "zz" or with that code.');
});
