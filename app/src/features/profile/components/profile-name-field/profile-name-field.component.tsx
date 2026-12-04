import { Field } from "@shared/components/field";
import { NAME_MAX } from "../../constants/profile-rules.constants";
import { NAME_NOTE } from "../../constants/profile-words.constants";
import { nameProblem, seenLength } from "../../utils/name-check.util";
import { renameRefused, withChange } from "../../utils/profile-draft.util";
import type { ProfileNameFieldProps } from "./types/profile-name-field.types";
import { renameLimitText } from "./utils/rename-limit.util";

/**
 * My name, being changed in place: what any name may be, under it; what's wrong with this one instead, or,
 * past the third change in 30 minutes, when the next is allowed.
 */
export function ProfileNameField({ mine, name, onName }: ProfileNameFieldProps) {
  const limited = renameRefused(withChange(mine, { name }), mine) ? renameLimitText(mine.nextNameChangeAt ?? "") : null;
  const wrong = nameProblem(name) ?? limited;
  return (
    <Field
      lines="one"
      label="Name"
      value={name}
      onChange={onName}
      limit={NAME_MAX}
      count={seenLength(name)}
      note={wrong ?? NAME_NOTE}
      invalid={!!wrong}
    />
  );
}
