/**
 * Where a row is drawn while another is dragged: moved by `y` px, held (lifted, following the
 * pointer), or put in its new place at once (no glide).
 */
export interface RowShift {
  y: number;
  held: boolean;
  snap: boolean;
}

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
