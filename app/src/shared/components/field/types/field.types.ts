import type { ReactNode } from "react";

export interface FieldProps {
  /** What it asks for; starts exactly at the box's border. */
  label: string;
  /** A quiet word after the label, such as "(optional)". */
  hint?: string | undefined;
  value: string;
  onChange: (value: string) => void;
  /** One line (a name), or several (a message, an About: `rows` tall). */
  lines?: "one" | "many" | undefined;
  rows?: number | undefined;
  id?: string | undefined;
  placeholder?: string | undefined;
  /** Counts and cuts at this many (UTF-16) characters. */
  maxLength?: number | undefined;
  /**
   * A limit counted as people see characters (an emoji is one): the counter shows `count`/`limit`
   * and the box isn't cut, so its form says what's wrong instead.
   */
  limit?: number | undefined;
  count?: number | undefined;
  /** A line under the box: what the field takes, or what's wrong with it (`invalid`). */
  note?: ReactNode;
  invalid?: boolean | undefined;
  /** What sits at the end of the row under the box (its form's button). */
  action?: ReactNode;
}
