import { describe, expect, it } from "vitest";
import { parseEvent } from "./parse-event.util";

describe("parseEvent", () => {
  it("reads a known event with its data", () => {
    expect(parseEvent("person.left", '{"code":"ANA00001"}')).toEqual({
      type: "person.left",
      data: { code: "ANA00001" },
    });
  });

  it("drops an event this app doesn't know, as from a newer API", () => {
    expect(parseEvent("room.renamed", '{"name":"x"}')).toBeNull();
  });

  it("drops broken data", () => {
    expect(parseEvent("person.left", "{not json")).toBeNull();
    expect(parseEvent("person.left", "42")).toBeNull();
  });
});
