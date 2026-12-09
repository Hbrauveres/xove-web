import { describe, expect, it } from "vitest";
import { aUser } from "@testing/fakes/api.fake";
import { hueOf } from "@shared/utils/person-colour.util";
import { bannerOf, firstName } from "./is-this-you.util";

describe("Is this you?'s parts", () => {
  it("takes the first word of a whole name", () => {
    expect(firstName("Henrique Brauveres")).toBe("Henrique");
    expect(firstName("  Marina  ")).toBe("Marina");
  });

  it("shows the person's own banner, or the one drawn from their code", () => {
    const me = aUser({ code: "P0000999", banner: null });
    expect(bannerOf(me)).toMatchObject({ banner: null, code: "P0000999", hue: hueOf("P0000999") });
  });
});
