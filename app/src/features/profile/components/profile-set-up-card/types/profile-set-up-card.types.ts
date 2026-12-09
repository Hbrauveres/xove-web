import type { ImageKind } from "@services/xove-api-service";
import type { ReactNode } from "react";
import type { Profile } from "@services/xove-api-service";

export interface ProfileSetUpCardProps {
  /** My profile as it is now: the picture and banner the tiles describe. */
  profile: Profile;
  /** My banner, drawn along the card's top and in its tile. */
  banner: ReactNode;
  /** The name as it's typed. */
  name: string;
  onName: (name: string) => void;
  /** What's wrong with it (the profile's rules, or the API's refusal), or null. */
  wrong: string | null;
  /** Continue was pressed and its answer is awaited. */
  going: boolean;
  onGo: () => void;
  /** A tile pressed: its editor takes the card's place. */
  onOpen: (editor: ImageKind) => void;
}
