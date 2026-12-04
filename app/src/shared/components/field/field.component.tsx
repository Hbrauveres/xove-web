import { useId } from "react";
import styles from "./field.component.module.css";
import type { FieldProps } from "./types/field.types";
import { counterText } from "./utils/counter-text.util";

/**
 * A text field: its label starting exactly at the box's border, the box (one line or several),
 * and under it a note and a counter when it has a limit, with the form's button at the row's end.
 */
export function Field(props: FieldProps) {
  const { label, hint, value, onChange, lines = "many", rows, id, placeholder, maxLength, note, invalid } = props;
  const own = useId();
  const box = id ?? own;
  const counter = counterText(props);
  const attributes = {
    id: box,
    className: styles.box,
    placeholder,
    maxLength,
    value,
    "aria-invalid": invalid || undefined,
    "aria-describedby": note ? `${box}-note` : undefined,
  };
  return (
    <div className={styles.field}>
      <label htmlFor={box} className={styles.label}>
        {label} {hint && <span className={styles.hint}>{hint}</span>}
      </label>
      {lines === "one" ? (
        <input type="text" {...attributes} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <textarea rows={rows} {...attributes} onChange={(e) => onChange(e.target.value)} />
      )}
      <div className={styles.row}>
        {note && (
          <span id={`${box}-note`} className={styles.note} data-wrong={invalid || undefined}>
            {note}
          </span>
        )}
        {counter && <span className={styles.counter}>{counter}</span>}
        {props.action}
      </div>
    </div>
  );
}
