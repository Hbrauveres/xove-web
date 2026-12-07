import type { ProfileEntry } from "@shared/stores/profile-cache-store";

/** What the popup is called: "Your profile" on mine, "Marina's profile" on someone's, until then "Profile". */
export function popupLabel(entry: ProfileEntry, mine: boolean): string {
  if (mine) return "Your profile";
  return entry.status === "ready" ? `${entry.profile.name}'s profile` : "Profile";
}
