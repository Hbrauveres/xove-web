/** Which row a pointer's height is over, from the rows' top and bottom edges; null over none. */
export function rowAt(rows: { top: number; bottom: number }[], y: number): number | null {
  const at = rows.findIndex((r) => y >= r.top && y < r.bottom);
  return at < 0 ? null : at;
}
