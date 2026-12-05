import type { ReactNode } from "react";
import type { Profile } from "@services/xove-api-service";

/** My pieces, edited where they are: each given what everyone sees there (nothing, when it's empty). */
export interface MyPieces {
  name: (shown: ReactNode) => ReactNode;
  about: (shown: ReactNode) => ReactNode;
  accounts: ReactNode;
  /** The images' round buttons: on the picture's lower edge, on the banner's top right. */
  picture: ReactNode;
  banner: ReactNode;
}

export interface ProfileViewProps {
  profile: Profile;
  mine: boolean;
  /** layer: over the room, under the layer's floating bar; alone: from the screen's very top, under the header. */
  place: "layer" | "alone";
  /** The right column: the Comments card. */
  comments?: ReactNode;
  /** On my own: my pieces, in their places. */
  pieces?: MyPieces | undefined;
  /** On my own: an × on each previous name. */
  onHideName?: ((name: string) => void) | undefined;
  onHideAll?: (() => void) | undefined;
}
