import type { KeyboardEvent, RefObject } from "react";

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  /** What it finds, shown while it's empty and said to screen readers. */
  placeholder: string;
  /** header: the header's pill on glass; panel: a field inside a panel. */
  variant: "header" | "panel";
  /** The field itself, for what holds it to focus it. */
  inputRef?: RefObject<HTMLInputElement | null> | undefined;
  onKeyDown?: ((e: KeyboardEvent<HTMLInputElement>) => void) | undefined;
  /** What the × does instead of emptying it (the header's folds the search). */
  onClear?: (() => void) | undefined;
  /** The list it filters or fills, for screen readers. */
  controls?: string | undefined;
  /** Its holder's own look on top (the header's unrolling). */
  className?: string | undefined;
}
