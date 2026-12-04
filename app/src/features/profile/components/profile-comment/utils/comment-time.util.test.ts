import { expect, it } from "vitest";
import { commentTime } from "./comment-time.util";

const NOW = Date.parse("2026-12-04T12:00:00Z");
const before = (ms: number) => new Date(NOW - ms).toISOString();

it("says how long ago, in the largest whole unit", () => {
  expect(commentTime(before(20_000), NOW)).toBe("just now");
  expect(commentTime(before(4 * 60_000), NOW)).toBe("4 min ago");
  expect(commentTime(before(3 * 3_600_000 + 59 * 60_000), NOW)).toBe("3 h ago");
  expect(commentTime(before(30 * 3_600_000), NOW)).toBe("yesterday");
  expect(commentTime(before(5 * 86_400_000), NOW)).toBe("5 days ago");
});

it("gives the day after a week", () => {
  expect(commentTime("2026-03-12T09:00:00Z", NOW)).toBe("12 Mar 2026");
});
