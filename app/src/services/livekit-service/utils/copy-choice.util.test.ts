import { describe, expect, it } from "vitest";
import { frozenSeconds, frozeTooMuch, withReading } from "./copy-choice.util";

describe("whether the big picture freezes", () => {
  it("reads the frozen time from the receiver's stats", () => {
    expect(frozenSeconds([{ type: "inbound-rtp", kind: "video", totalFreezesDuration: 2.5 }])).toBe(2.5);
    expect(frozenSeconds([])).toBe(0);
  });

  it("is too much after more than a second within the window", () => {
    expect(frozeTooMuch([3, 3.5, 4])).toBe(false);
    expect(frozeTooMuch([3, 3.5, 4.2])).toBe(true);
  });

  it("forgets readings older than the window", () => {
    let readings: number[] = [0];
    for (let i = 0; i < 10; i++) readings = withReading(readings, 5);
    expect(frozeTooMuch(readings)).toBe(false);
  });
});
