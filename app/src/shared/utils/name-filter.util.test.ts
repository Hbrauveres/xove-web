import { expect, it } from "vitest";
import { nameHolds } from "./name-filter.util";

it("finds a name by any part, in any case or accent", () => {
  expect(nameHolds("Marília", "MARI")).toBe(true);
  expect(nameHolds("Ana Maria", "maria")).toBe(true);
  expect(nameHolds("João", "joao ")).toBe(true);
  expect(nameHolds("Rafa", "mar")).toBe(false);
});
