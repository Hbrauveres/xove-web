import { Link } from "react-router";
import type { EntryCardFootProps } from "./types/entry-card-foot.types";
import styles from "./entry-card-foot.component.module.css";

/** A card's foot, under a line: "New to Xovê? Create an account", "Not you? Use another account". */
export function EntryCardFoot({ question, action, centred = false }: EntryCardFootProps) {
  return (
    <>
      <div className={styles.sep} />
      <p className={`${styles.foot} ${centred ? styles.centred : ""}`}>
        {question}{" "}
        {"to" in action ? (
          <Link to={action.to} className={styles.link}>
            {action.label}
          </Link>
        ) : (
          <button type="button" className={`${styles.link} ${styles.button}`} onClick={action.onClick}>
            {action.label}
          </button>
        )}
      </p>
    </>
  );
}
