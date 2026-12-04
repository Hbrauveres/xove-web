import { expect, it } from "vitest";
import { hueBanner } from "./hue-banner.util";

it("is the person's own hue", () => {
  expect(hueBanner(150)).toContain("hsl(150 ");
  expect(hueBanner(150)).not.toContain("hsl(15 ");
});
