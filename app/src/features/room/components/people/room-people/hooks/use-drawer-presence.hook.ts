import { useEffect, useState } from "react";
import { DRAWER_MS } from "../constants/room-people.constants";

/**
 * Whether the drawer is in the page: as soon as it opens, and through its fold; then it leaves, so
 * nothing of it (its tabs, its lines) stays behind in the room.
 */
export function useDrawerPresence(open: boolean): boolean {
  const [folded, setFolded] = useState(!open);
  // React's "adjust state when a prop changes": opened, it's back in the page at once.
  if (open && folded) setFolded(false);
  useEffect(() => {
    if (open) return;
    const leave = window.setTimeout(() => setFolded(true), DRAWER_MS);
    return () => window.clearTimeout(leave);
  }, [open]);
  return open || !folded;
}
