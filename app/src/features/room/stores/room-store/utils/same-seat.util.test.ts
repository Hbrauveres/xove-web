import { describe, expect, it } from "vitest";
import { sameSeat } from "./same-seat.util";

describe("sameSeat", () => {
  it("is the same seat, place or offer whatever its seconds say", () => {
    expect(sameSeat({ status: "in" }, { status: "in" })).toBe(true);
    expect(sameSeat({ status: "waiting", place: 2 }, { status: "waiting", place: 2 })).toBe(true);
    expect(
      sameSeat(
        { status: "offered", until: "2026-12-04T20:01:00Z", seconds: 60 },
        { status: "offered", until: "2026-12-04T20:01:00Z", seconds: 41 },
      ),
    ).toBe(true);
  });

  it("is another when the place, the offer or the status changed", () => {
    expect(sameSeat({ status: "waiting", place: 2 }, { status: "waiting", place: 1 })).toBe(false);
    expect(sameSeat({ status: "waiting", place: 1 }, { status: "in" })).toBe(false);
    expect(sameSeat({ status: "left" }, { status: "in" })).toBe(false);
    expect(sameSeat(null, { status: "in" })).toBe(false);
  });
});
