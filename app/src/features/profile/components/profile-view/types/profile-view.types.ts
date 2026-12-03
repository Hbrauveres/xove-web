import type { Profile } from "@services/xove-api-service";

export interface ProfileViewProps {
  profile: Profile;
  mine: boolean;
  /** On my own: Edit profile, and an × on each previous name. */
  onEdit?: (() => void) | undefined;
  onHideName?: ((name: string) => void) | undefined;
  onHideAll?: (() => void) | undefined;
}
