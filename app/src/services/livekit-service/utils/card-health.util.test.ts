import { describe, expect, it } from "vitest";
import { behindAfter, cardGaveUp, cardSample } from "./card-health.util";

const sample = (captured: number, sent: number, active = true) => ({ captured, sent, active });

describe("whether the graphics card keeps up", () => {
  it("reads frames captured and sent from the sender's stats", () => {
    expect(
      cardSample([
        { type: "media-source", kind: "video", framesPerSecond: 60 },
        { type: "outbound-rtp", kind: "video", framesPerSecond: 31, active: true },
      ]),
    ).toEqual(sample(60, 31));
  });

  it("is behind sending under three quarters of a 60 fps capture, for five seconds in a row", () => {
    let behind = 0;
    for (let second = 0; second < 4; second++) behind = behindAfter(behind, sample(60, 31));
    expect(cardGaveUp(behind)).toBe(false);
    expect(cardGaveUp(behindAfter(behind, sample(60, 31)))).toBe(true);
  });

  it("starts counting again after a good second", () => {
    expect(behindAfter(4, sample(60, 58))).toBe(0);
  });

  it("isn't behind when the picture only changes 30 times a second, or nobody takes it", () => {
    expect(behindAfter(4, sample(30, 20))).toBe(0);
    expect(behindAfter(4, sample(60, 0, false))).toBe(0);
  });
});
