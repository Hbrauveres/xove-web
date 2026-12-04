import type { XoveEvent } from "@services/event-stream-service";
import type { ProfileEntry } from "../types/profile-entry.types";

/**
 * A profile the cache holds, after an event about its person: their whole profile when it changed, or
 * their new name and picture; the same entry for anything else, or one it isn't showing.
 */
export function profileAfter(entry: ProfileEntry | undefined, event: XoveEvent): ProfileEntry | undefined {
  if (entry?.status !== "ready") return entry;
  const { profile } = entry;
  if (event.type === "profile.changed" && event.data.profile.code === profile.code) {
    return { status: "ready", profile: event.data.profile };
  }
  if (event.type === "person.changed" && event.data.code === profile.code) {
    if (event.data.name === profile.name && event.data.picture === profile.picture) return entry;
    return { status: "ready", profile: { ...profile, name: event.data.name, picture: event.data.picture } };
  }
  return entry;
}
