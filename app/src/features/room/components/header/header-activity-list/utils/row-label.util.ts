import type { ActivityRow } from "../types/header-activity-list.types";

/** What a row's button says: the stream being watched, one to watch, or a comment to read. */
export function rowLabel(row: ActivityRow, ago: string): string {
  if (row.watched) return `${row.text}: watching`;
  return row.watchable ? `${row.text}, ${ago}: watch` : `${row.text}, ${ago}: open your profile`;
}
