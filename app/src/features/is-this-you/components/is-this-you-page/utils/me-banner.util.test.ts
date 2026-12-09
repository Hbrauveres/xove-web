import { expect, it } from "vitest";
import { aUser } from "@testing/fakes/api.fake";
import { hueOf } from "@shared/utils/person-colour.util";
import { bannerOf } from "./me-banner.util";

it("shows the person's own banner, or the one drawn from their code", () => {
  const me = aUser({ code: "P0000999", banner: null });
  expect(bannerOf(me)).toMatchObject({ banner: null, code: "P0000999", hue: hueOf("P0000999") });
});
