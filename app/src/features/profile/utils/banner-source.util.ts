import type { Profile } from "@services/xove-api-service";
import { hueOf } from "@shared/utils/person-colour.util";

/** What my banner shows, as the banner and its editor take it: the picture, the colours, or the ones from my code. */
export function bannerSource(profile: Profile) {
  return {
    banner: profile.banner,
    colours: profile.bannerColours,
    shows: profile.bannerShows,
    code: profile.code,
    hue: hueOf(profile.code),
  };
}
