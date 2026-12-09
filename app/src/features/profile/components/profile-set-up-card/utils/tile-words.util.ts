import type { Profile } from "@services/xove-api-service";
import { SET_UP_CARD_COPY as COPY } from "../constants/profile-set-up-card.constants";

/** What the picture holds now: the photo, or just the initial. */
export const pictureWords = (profile: Profile) => (profile.picture ? COPY.photo : COPY.initial);

/** What the banner shows now: the photo, the person's colours, or the colours drawn from their code. */
export function bannerWords(profile: Profile) {
  if (profile.banner && profile.bannerShows !== "colours") return COPY.photo;
  if (profile.bannerColours) return COPY.colours;
  return COPY.drawn;
}
