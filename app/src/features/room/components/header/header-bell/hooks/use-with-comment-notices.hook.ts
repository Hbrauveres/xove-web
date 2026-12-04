import { useMemo } from "react";
import type { ActivityEvent, Friend } from "../../../../types/room-view.types";
import { useCommentNotices } from "./use-comment-notices.hook";

/**
 * The room's events with the comments left on my profile among them, in time order, and the
 * people they name with the comments' authors added.
 */
export function useWithCommentNotices(events: ActivityEvent[], people: Friend[]) {
  const notices = useCommentNotices();
  return useMemo(
    () => ({
      events: notices.events.length ? [...events, ...notices.events].sort((a, b) => a.at - b.at) : events,
      people: [...people, ...notices.authors.filter((a) => !people.some((p) => p.id === a.id))],
    }),
    [events, people, notices],
  );
}
