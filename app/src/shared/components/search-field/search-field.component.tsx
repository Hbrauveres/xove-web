import { useRef } from "react";
import { Icon } from "@shared/components/icon";
import styles from "./search-field.component.module.css";
import type { SearchFieldProps } from "./types/search-field.types";

/**
 * A one-line search: a magnifier, the text in the body's font, and an × once something is typed,
 * which empties it and keeps the keyboard in it (or does what its holder says instead).
 */
export function SearchField({
  value,
  onChange,
  placeholder,
  variant,
  inputRef,
  onKeyDown,
  onClear,
  controls,
  className,
}: SearchFieldProps) {
  const own = useRef<HTMLInputElement | null>(null);
  const field = inputRef ?? own;
  return (
    <span className={[styles.field, styles[variant], className].filter(Boolean).join(" ")}>
      <Icon name="search" className={styles.glass} />
      <input
        ref={field}
        type="search"
        className={styles.input}
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-controls={controls}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
      />
      {value && (
        <button
          type="button"
          className={styles.clear}
          aria-label="Clear"
          onClick={() => {
            if (onClear) return onClear();
            onChange("");
            field.current?.focus();
          }}
        >
          <Icon name="close-fine" />
        </button>
      )}
    </span>
  );
}
