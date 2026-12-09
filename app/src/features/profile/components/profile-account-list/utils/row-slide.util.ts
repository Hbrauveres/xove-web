import { ROW_MIDDLE } from "../constants/profile-account-list.constants";

/**
 * How far a row moves while another is dragged from one place to another, from the rows' tops measured
 * when the drag began: the rows between slide one place toward where it came from, and the dragged row's
 * own value is where it settles. Taking each place's own top keeps uneven gaps lined up.
 */
export function slideBy(tops: readonly number[], from: number, to: number, row: number): number {
  const at = (i: number) => tops[i] ?? 0;
  if (row === from) return at(to) - at(from);
  if (from < to && row > from && row <= to) return at(row - 1) - at(row);
  if (from > to && row >= to && row < from) return at(row + 1) - at(row);
  return 0;
}

/** Where a row dragged by `dy` would land: the place its middle is over, kept inside the list. */
export function landingOf(rows: readonly { top: number; bottom: number }[], from: number, dy: number): number {
  const held = rows[from];
  if (!held) return from;
  const middle = held.top + (held.bottom - held.top) * ROW_MIDDLE + dy;
  const over = rows.findIndex((r, i) => middle < r.bottom || i === rows.length - 1);
  return Math.max(0, over);
}
