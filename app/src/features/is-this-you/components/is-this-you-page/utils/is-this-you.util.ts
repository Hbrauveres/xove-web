import type { Me } from "@services/xove-api-service";
import { hueOf } from "@shared/utils/person-colour.util";

/** What the person's banner shows: their picture or colours, or the one drawn from their code. */
export function bannerOf(me: Me) {
  return {
    banner: me.banner ?? null,
    colours: me.bannerColours,
    shows: me.bannerShows,
    code: me.code,
    hue: hueOf(me.code),
  };
}

/** The first word of a whole name, for "Continue as …". */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
