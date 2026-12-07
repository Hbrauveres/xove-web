import type { PersonCode } from "@services/xove-api-service";

export interface PeopleCardProps {
  /** Whose profile. */
  code: PersonCode;
  /** It's mine: "Your profile". */
  mine: boolean;
  /** Folds it back into the row: its ✕, Escape, or a press on its top. */
  onFold: () => void;
}
