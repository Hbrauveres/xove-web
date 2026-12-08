import { PeopleHeading } from "../people-heading";
import { PeopleRow } from "../people-row";
import styles from "./people-section.component.module.css";
import type { PeopleSectionProps } from "./types/people-section.types";

/** A section of the drawer's people: its heading with how many, then a row each; empty, it hides. */
export function PeopleSection({ label, rows }: PeopleSectionProps) {
  if (rows.length === 0) return null;
  return (
    <section className={styles.section}>
      <PeopleHeading count={rows.length}>{label}</PeopleHeading>
      <ul className={styles.rows} aria-label={label}>
        {rows.map(({ id, ...row }) => (
          <li key={id}>
            <PeopleRow {...row} />
          </li>
        ))}
      </ul>
    </section>
  );
}
