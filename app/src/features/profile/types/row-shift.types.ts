/**
 * Where a row is drawn while another is dragged: moved by `y` px, held (lifted, following the
 * pointer), settling (let go, gliding into its place, still above the others), or put in its new place at
 * once (no glide).
 */
export interface RowShift {
  y: number;
  held: boolean;
  settling: boolean;
  snap: boolean;
}
