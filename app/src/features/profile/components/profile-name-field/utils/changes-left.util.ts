import { RENAME_MINUTES, RENAMES } from "../../../constants/profile-rules.constants";

/** What any name may be, and how many changes are left before the limit. */
export function changesLeftText(left: number): string {
  const changes = left === 1 ? "change" : "changes";
  return `Anyone can use any name. ${left} ${changes} left (${RENAMES} every ${RENAME_MINUTES} minutes).`;
}
