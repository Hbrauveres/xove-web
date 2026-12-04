/** Admin's head line: how many are waiting, then how many are in ("1 waiting · 3 members"). */
export function adminCounts(waiting: number, members: number): string {
  return `${waiting} waiting · ${members} ${members === 1 ? "member" : "members"}`;
}
