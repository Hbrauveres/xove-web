import { describe, expect, it, vi } from "vitest";
import { watchCard } from "./card-watch.service";

const report = (sent: number) =>
  new Map([
    ["source", { type: "media-source", kind: "video", framesPerSecond: 60 }],
    ["rtp", { type: "outbound-rtp", kind: "video", framesPerSecond: sent }],
  ]) as unknown as RTCStatsReport;

describe("watching the card", () => {
  it("gives up after the card stayed behind, and says so again only after as long", async () => {
    vi.useFakeTimers();
    const gaveUp = vi.fn();
    watchCard(async () => report(20), gaveUp);
    await vi.advanceTimersByTimeAsync(5_500);
    expect(gaveUp).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(5_000);
    expect(gaveUp).toHaveBeenCalledTimes(2);
  });

  it("says nothing once stopped", async () => {
    vi.useFakeTimers();
    const gaveUp = vi.fn();
    watchCard(async () => report(20), gaveUp)();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(gaveUp).not.toHaveBeenCalled();
  });
});
