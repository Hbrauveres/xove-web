import type { PersonCode } from "@services/xove-api-service";
import type { ProfileEntry } from "@shared/stores/profile-cache-store";

export interface PeopleCardProps {
  /** Whose profile. */
  code: PersonCode;
  /** Their profile as the cache has it, which the row waited for: the card never asks again. */
  entry: ProfileEntry;
  /** It's mine: "Your profile". */
  mine: boolean;
  /** Live: the ring on the picture; green while my voice is sent. */
  live?: boolean | undefined;
  talking?: boolean | undefined;
  /** Folds it back into the row: its ✕, Escape, or a press on its top. */
  onFold: () => void;
}
