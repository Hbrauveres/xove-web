import { Field } from "@shared/components/field";
import { NAME_MAX } from "../../constants/profile-rules.constants";
import { nameProblem, seenLength } from "../../utils/name-check.util";
import { renameRefused, withChange } from "../../utils/profile-draft.util";
import type { ProfileNameFieldProps } from "./types/profile-name-field.types";
import { changesLeftText } from "./utils/changes-left.util";
import { renameLimitText } from "./utils/rename-limit.util";

/**
 * My name, being changed in place: under it, what any name may be and how many changes are left, or,
 * past the third change in 30 minutes, when the next is allowed; what's wrong with this one instead.
 */
export function ProfileNameField({ mine, name, onName }: ProfileNameFieldProps) {
  const left = mine.nameChangesLeft;
  const limit = renameLimitText(mine.nextNameChangeAt ?? "");
  const wrong = nameProblem(name) ?? (renameRefused(withChange(mine, { name }), mine) ? limit : null);
  return (
    <Field
      lines="one"
      label="Name"
      value={name}
      onChange={onName}
      limit={NAME_MAX}
      count={seenLength(name)}
      note={wrong ?? (left > 0 ? changesLeftText(left) : limit)}
      invalid={!!wrong}
    />
  );
}
