import type { Profile } from "@services/xove-api-service";

/** Nothing of their own yet: no picture, no banner, no words, no place to find them. */
const isEmpty = (p: Profile) =>
  !p.picture && !p.banner && !p.bannerColours && !p.about?.trim() && p.accounts.length === 0;

/**
 * Whether to invite someone to set up their profile: a member from before profiles (`joined` before
 * `cutoff`, both `YYYY-MM-DD`), whose profile is still empty, and who hasn't answered in this browser.
 * A join day the API doesn't send invites no one.
 */
export function inviteDue(profile: Profile, answered: boolean, cutoff: string): boolean {
  if (answered || !profile.joined) return false;
  return profile.joined < cutoff && isEmpty(profile);
}
