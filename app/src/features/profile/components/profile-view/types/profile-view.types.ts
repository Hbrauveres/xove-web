import type { ReactNode } from "react";
import type { Profile } from "@services/xove-api-service";

export interface ProfileViewProps {
  profile: Profile;
  mine: boolean;
  /** layer: over the room, under the layer's floating bar; alone: from the screen's very top, under the header. */
  place: "layer" | "alone";
  /** The right column: the Comments card. */
  comments?: ReactNode;
  /** On my own: Edit profile, and an × on each previous name. */
  onEdit?: (() => void) | undefined;
  onHideName?: ((name: string) => void) | undefined;
  onHideAll?: (() => void) | undefined;
}
