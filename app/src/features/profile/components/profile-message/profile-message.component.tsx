import styles from "./profile-message.component.module.css";
import type { ProfileMessageProps } from "./types/profile-message.types";

/** What the profile screen says instead of a profile: loading, a failure, or no one with that code. */
export function ProfileMessage({ text, heading = false }: ProfileMessageProps) {
  return heading ? (
    <h1 className={`${styles.message} ${styles.heading}`}>{text}</h1>
  ) : (
    <p className={styles.message}>{text}</p>
  );
}
