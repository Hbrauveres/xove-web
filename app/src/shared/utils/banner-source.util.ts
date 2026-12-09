import type { BannerColours, BannerShows } from "@services/xove-api-service";
import { hueOf } from "./person-colour.util";

/** What a person's banner is drawn from, as the API sends it on a profile or on me. */
type BannerFields = {
  code: string;
  banner?: string | null | undefined;
  bannerColours?: BannerColours | null | undefined;
  bannerShows?: BannerShows | null | undefined;
};

/** What a person's banner shows, as the banner and its editor take it: the picture, the colours, or their code's. */
export function bannerSource(person: BannerFields) {
  return {
    banner: person.banner ?? null,
    colours: person.bannerColours,
    shows: person.bannerShows,
    code: person.code,
    hue: hueOf(person.code),
  };
}
