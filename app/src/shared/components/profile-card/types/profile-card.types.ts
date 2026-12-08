import type { Profile } from "@services/xove-api-service";

export interface ProfileCardProps {
  profile: Profile;
  mine: boolean;
  /** Opens the full profile: the name, and "+N" past the first accounts. */
  onOpen?: (() => void) | undefined;
  /** They're live: the red ring on the picture, as everywhere a live face shows. */
  live?: boolean | undefined;
  /** Live and it's my voice being sent: the ring turns green. */
  talking?: boolean | undefined;
}
