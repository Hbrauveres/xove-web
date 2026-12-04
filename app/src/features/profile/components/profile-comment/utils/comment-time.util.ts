import { DAYS_PER_WEEK, MONTH_NAMES, MS_PER_DAY } from "@shared/constants/time.constants";
import { timeAgo } from "@shared/utils/time-ago.util";

/** When a comment was left, in words: "just now", "4 min ago", "3 h ago", "yesterday", "5 days ago", "12 Mar 2026". */
export function commentTime(at: string, now = Date.now()): string {
  const then = Date.parse(at);
  const days = Math.floor((now - then) / MS_PER_DAY);
  if (days < 1) return timeAgo(then, now);
  if (days === 1) return "yesterday";
  if (days < DAYS_PER_WEEK) return `${days} days ago`;
  const day = new Date(then);
  return `${day.getUTCDate()} ${MONTH_NAMES[day.getUTCMonth()]} ${day.getUTCFullYear()}`;
}
