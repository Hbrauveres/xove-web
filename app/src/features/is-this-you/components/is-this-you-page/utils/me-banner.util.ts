import type { Me } from "@services/xove-api-service";
import { hueOf } from "@shared/utils/person-colour.util";

/** What the signed-in person's banner shows: their picture or colours, or the one drawn from their code. */
export function bannerOf(me: Me) {
  return {
    banner: me.banner ?? null,
    colours: me.bannerColours,
    shows: me.bannerShows,
    code: me.code,
    hue: hueOf(me.code),
  };
}
