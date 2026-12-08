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
        <meter
          data-said
          min={0}
          max={total}
          value={taken}
          aria-label="Seats taken"
          aria-valuetext={`${taken} of ${total} seats taken`}
        />
        <span className={styles.track} aria-hidden="true" style={fill} />
        <span className={styles.count} aria-hidden="true">
          <b>{taken}</b>/{total}
        </span>
      </div>
    </div>
  );
}
