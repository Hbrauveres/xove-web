import { Tooltip } from "@shared/components/tooltip";
import { ONLY_THE_NAME } from "@shared/constants/person-name.constants";
import styles from "./person-row.component.module.css";
import type { PersonRowProps } from "./types/person-row.types";

/**
 * A person in a row: their face, their name and a line under it, and what ends the row. A row that
 * does something is a button, lit like a menu row when pointed at; its name cut, the row says it
 * whole in the tooltip (`tip`), on a rest or the keyboard.
 */
export function PersonRow({ face, label, name, line, end, onPick, pickLabel, tip, className }: PersonRowProps) {
  const look = [styles.row, onPick && styles.pick, className].filter(Boolean).join(" ");
  const content = (
    <>
      {face}
      <span className={styles.text}>
        {label && <span className={styles.quiet}>{label}</span>}
        {label && " "}
        <span className={styles.name} data-name>
          {name}
        </span>
        {/* A space between the words, so they're read apart: "Rafa Sharing their screen". */}
        {line && " "}
        {line && <span className={styles.quiet}>{line}</span>}
      </span>
      {end}
    </>
  );
  if (onPick)
    return (
      <Tooltip text={tip} cutOnly={ONLY_THE_NAME}>
        <button type="button" className={look} onClick={(e) => onPick(e.currentTarget)}>
          {/* What it does, said first; the words it shows follow, so a voice saying them finds it. */}
          {pickLabel && <span data-said>{pickLabel}:</span>}
          {pickLabel && " "}
          {content}
        </button>
      </Tooltip>
    );
  return <div className={look}>{content}</div>;
}
