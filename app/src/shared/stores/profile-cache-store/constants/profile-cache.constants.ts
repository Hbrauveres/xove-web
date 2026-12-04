import type { ProfileEntry } from "../types/profile-entry.types";

/** What a profile that couldn't be fetched says, when the API didn't answer. */
export const PROFILE_UNREACHABLE = "Couldn't load this profile. Check your connection and try again.";

/** A profile not asked for yet, or on its way. */
export const LOADING: ProfileEntry = { status: "loading" };

/** The API's answer for a code that's no member's. */
export const NOT_FOUND = 404;
