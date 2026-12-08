import { describe, expect, it } from "vitest";
import { aSharer } from "@testing/factories/sharer.factory";
import type { Friend } from "../../../../types/room-view.types";
import type { PeopleFacts } from "../../../../types/people.types";
import { peopleSections } from "./people-sections.util";

const friend = (id: string, name: string): Friend => ({ id, name, hue: 10, online: true });

/** Six people, me among them; Rafa and Marina live, Marina on my stage, each arrived at their time. */
function facts(extra: Partial<PeopleFacts> = {}): PeopleFacts {
  return {
    people: [
      friend("ME", "Henrique"),
      friend("A", "Ana"),
      friend("B", "Bia"),
      friend("C", "Caio"),
      friend("M", "Marina"),
      friend("R", "Rafa"),
    ],
    meId: "ME",
    sharers: [aSharer({ id: "R", name: "Rafa", since: 100 }), aSharer({ id: "M", name: "Marina", since: 200 })],
    stageId: "M",
    watchingOf: { ME: { sharerId: "M", kind: "screen" }, A: { sharerId: "R", kind: "screen" } },
    arrivedAt: { ME: 50, A: 30, B: 10, C: 20, M: 5, R: 6 },
    ...extra,
  };
}

describe("the drawer's sections", () => {
  it("puts everyone live on screen, the stage's first, then by when they started", () => {
    const { onScreen } = peopleSections(facts());
    expect(onScreen.map((s) => s.person.name)).toEqual(["Marina", "Rafa"]);
  });

  it("puts everyone else in Watching, me first, then by when they arrived", () => {
    const { watching } = peopleSections(facts());
    expect(watching.map((w) => w.person.name)).toEqual(["Henrique", "Bia", "Caio", "Ana"]);
    expect(watching[0]?.mine).toBe(true);
  });

  it("gives each their line: whom they watch, or hanging around", () => {
    const { watching } = peopleSections(facts());
    expect(watching.find((w) => w.person.id === "A")?.line).toEqual({ words: "Watching", name: "Rafa" });
    expect(watching.find((w) => w.person.id === "B")?.line).toEqual({ words: "Hanging around", name: null });
  });

  it("puts someone with no arrival time last, by name", () => {
    const { watching } = peopleSections(facts({ arrivedAt: { ME: 50, C: 20 } }));
    expect(watching.map((w) => w.person.name)).toEqual(["Henrique", "Caio", "Ana", "Bia"]);
  });
});
