import type { CssVars } from "@shared/types/css-vars.types";
import { PeopleHeading } from "../people-heading";
import styles from "./people-seats.component.module.css";
import type { PeopleSeatsProps } from "./types/people-seats.types";

/** The room's seats: "Seats", a thin line glowing green as it fills, and how many of how many. */
export function PeopleSeats({ seats }: PeopleSeatsProps) {
  const { taken, total } = seats;
  const fill: CssVars = { "--taken": total > 0 ? Math.min(1, taken / total) : 0 };
  return (
    <div className={styles.seats}>
      <PeopleHeading>Seats</PeopleHeading>
      <div className={styles.line}>
        <span
          className={styles.track}
          role="meter"
          aria-label="Seats taken"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={taken}
          aria-valuetext={`${taken} of ${total} seats taken`}
          style={fill}
        />
        <span className={styles.count} aria-hidden="true">
          <b>{taken}</b>/{total}
        </span>
      </div>
    </div>
  );
}
