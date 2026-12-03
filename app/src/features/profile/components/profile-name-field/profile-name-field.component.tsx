import { Field } from "@shared/components/field";
import { NAME_MAX } from "../../constants/profile-rules.constants";
import { NAME_NOTE } from "../../constants/profile-words.constants";
import { nameProblem, seenLength } from "../../utils/name-check.util";
import { renameRefused } from "../../utils/profile-draft.util";
import type { ProfileNameFieldProps } from "./types/profile-name-field.types";
import { renameLimitText } from "./utils/rename-limit.util";

/**
 * The name in edit mode: what any name may be, under it; what's wrong with this one instead, or,
 * past the third change in 30 minutes, when the next is allowed.
 */
export function ProfileNameField({ mine, draft, onName }: ProfileNameFieldProps) {
  const limited = renameRefused(draft, mine) ? renameLimitText(mine.nextNameChangeAt ?? "") : null;
  const wrong = nameProblem(draft.name) ?? limited;
  return (
    <Field
      lines="one"
      label="Name"
      value={draft.name}
      onChange={onName}
      limit={NAME_MAX}
      count={seenLength(draft.name)}
      note={wrong ?? NAME_NOTE}
      invalid={!!wrong}
    />
  );
}
