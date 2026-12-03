/** The list with one item moved from one place to another (both kept inside the list). */
export function moved<T>(list: T[], from: number, to: number): T[] {
  const at = Math.max(0, Math.min(list.length - 1, to));
  if (from === at || from < 0 || from >= list.length) return list;
  const next = [...list];
  next.splice(at, 0, ...next.splice(from, 1));
  return next;
}
