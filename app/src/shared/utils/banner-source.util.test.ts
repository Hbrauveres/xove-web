import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { hueOf } from "@shared/utils/person-colour.util";
import { aUser } from "@testing/fakes/api.fake";
import { bannerSource } from "./banner-source.util";

it("takes the banner, its colours and what shows from my profile, with my code's colour", () => {
  const profile = aProfile({ code: "P0000999", banner: "/b.webp", bannerShows: "image" });
  expect(bannerSource(profile)).toEqual({
    banner: "/b.webp",
    colours: undefined,
    shows: "image",
    code: "P0000999",
    hue: hueOf("P0000999"),
  });
});

it("takes the signed-in person's own banner too, or none for the one drawn from their code", () => {
  const me = aUser({ code: "P0000999", banner: null });
  expect(bannerSource(me)).toMatchObject({ banner: null, code: "P0000999", hue: hueOf("P0000999") });
});
