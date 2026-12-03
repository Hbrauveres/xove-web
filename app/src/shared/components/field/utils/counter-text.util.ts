import type { FieldProps } from "../types/field.types";

/** The counter under the box ("5/32"), or null when the field has no limit. */
export function counterText({ value, count, limit, maxLength }: FieldProps): string | null {
  const upTo = limit ?? maxLength;
  return upTo === undefined ? null : `${count ?? value.length}/${upTo}`;
}
