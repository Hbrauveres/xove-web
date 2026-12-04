import type { XoveEvent } from "@services/event-stream-service";
import type { AdminLists } from "../types/admin.types";

/**
 * The admin's lists after an event: whole from a snapshot; a request added or decided, a member
 * added or removed. Before the lists are known, an event changes nothing; told twice, nothing more.
 */
export function listsAfter(lists: AdminLists | null, event: XoveEvent): AdminLists | null {
  if (event.type === "snapshot") return event.data.admin ?? lists;
  if (lists === null) return null;
  const { requests, members } = lists;
  switch (event.type) {
    case "access.requested":
      return { requests: [...requests.filter((r) => r.code !== event.data.request.code), event.data.request], members };
    case "access.decided":
      return { requests: requests.filter((r) => r.code !== event.data.code), members };
    case "member.added":
      return { requests, members: [...members.filter((m) => m.code !== event.data.member.code), event.data.member] };
    case "member.removed":
      return { requests, members: members.filter((m) => m.code !== event.data.code) };
    default:
      return lists;
  }
}
