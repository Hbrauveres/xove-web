import { useId } from "react";
import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import styles from "./profile-empty-box.component.module.css";
import type { ProfileEmptyBoxProps } from "./types/profile-empty-box.types";

/**
 * Something on my profile not set yet, shown only to me: a dashed box with its name, a line saying
 * what goes there, and a soft pill that starts adding it.
 */
export function ProfileEmptyBox({ title, line, add, onAdd }: ProfileEmptyBoxProps) {
  const heading = useId();
  const described = useId();
  return (
    <section
      className={`${styles.box} ${title ? styles.section : styles.inline}`}
      aria-labelledby={title ? heading : undefined}
      aria-describedby={described}
    >
      {title && (
        <h2 id={heading} className={styles.title}>
          {title}
        </h2>
      )}
      <p id={described} className={styles.line}>
        {line}
      </p>
      <Button variant="soft" onClick={onAdd}>
        <Icon name="plus" size={15} /> {add}
      </Button>
    </section>
  );
}
