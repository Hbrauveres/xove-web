import type { Profile } from "@services/xove-api-service";

export interface ProfileCardProps {
  profile: Profile;
  mine: boolean;
  /** Opens the full profile: the name, and "+N" past the first accounts. */
  onOpen?: (() => void) | undefined;
}
