import { describe, expect, it } from "vitest";
import { seatSaid } from "./seat-said.util";

describe("seatSaid", () => {
  it("takes a seat, a place or an offer as the API says it", () => {
    expect(seatSaid(null, { status: "waiting", place: 2 })).toEqual({
      seat: { status: "waiting", place: 2 },
      enterAgain: false,
    });
    expect(seatSaid({ status: "waiting", place: 1 }, { status: "in" })).toEqual({
      seat: { status: "in" },
      enterAgain: false,
    });
  });

  it("asks again when the API has no seat or place for me", () => {
    expect(seatSaid({ status: "in" }, null)).toEqual({ seat: { status: "in" }, enterAgain: true });
    expect(seatSaid({ status: "waiting", place: 1 }, { status: "out" }).enterAgain).toBe(true);
    expect(seatSaid(null, null).enterAgain).toBe(true);
  });

  it("keeps the seat it has when the API says the same", () => {
    const current = { status: "waiting" as const, place: 2 };

    expect(seatSaid(current, { status: "waiting", place: 2 }).seat).toBe(current);
  });

  it("doesn't ask again after I left the queue", () => {
    expect(seatSaid({ status: "left" }, { status: "out" })).toEqual({ seat: { status: "left" }, enterAgain: false });
  });
});
