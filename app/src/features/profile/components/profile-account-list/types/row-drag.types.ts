/**
 * A drag under way: from which place, over which, where the pointer was pressed and how far it went,
 * and the rows' edges when it began.
 */
export interface RowDrag {
  from: number;
  start: number;
  to: number;
  dy: number;
  settling: boolean;
  rows: { top: number; bottom: number }[];
}
