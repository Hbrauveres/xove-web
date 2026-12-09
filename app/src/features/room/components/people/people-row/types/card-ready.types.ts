import type { ProfileEntry } from "@shared/stores/profile-cache-store";

/** Someone's profile as the cache has it, and whether their card can be drawn whole. */
export interface CardReady {
  entry: ProfileEntry;
  ready: boolean;
}
