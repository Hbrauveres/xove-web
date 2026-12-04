import { MONTH_NAMES } from "@shared/constants/time.constants";

/** "Joined Jan 2024", from the day the account was made (`YYYY-MM-DD`); null when it isn't known. */
export function joinedLine(joined: string | undefined): string | null {
  const match = joined?.match(/^(\d{4})-(\d{2})-\d{2}$/);
  const month = match ? MONTH_NAMES[Number(match[2]) - 1] : undefined;
  return match && month ? `Joined ${month} ${match[1]}` : null;
}
