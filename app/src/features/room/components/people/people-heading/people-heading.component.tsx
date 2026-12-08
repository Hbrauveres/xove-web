import { CountChip } from "@shared/components/count-chip";
import styles from "./people-heading.component.module.css";
import type { PeopleHeadingProps } from "./types/people-heading.types";

/** A part of the drawer named in small capitals, as 1.0's panels are, with its count after it. */
export function PeopleHeading({ children, count }: PeopleHeadingProps) {
  return (
    <h3 className={styles.heading}>
      {children}
      {count !== undefined && (
        <>
          {" "}
          <CountChip count={count} />
        </>
      )}
    </h3>
  );
}
