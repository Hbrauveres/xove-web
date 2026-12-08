import type { PersonCode } from "@services/xove-api-service";

export interface PeopleCardProps {
  /** Whose profile. */
  code: PersonCode;
  /** It's mine: "Your profile". */
  mine: boolean;
  /** Live: the ring on the picture; green while my voice is sent. */
  live?: boolean | undefined;
  talking?: boolean | undefined;
  /** Folds it back into the row: its ✕, Escape, or a press on its top. */
  onFold: () => void;
}
