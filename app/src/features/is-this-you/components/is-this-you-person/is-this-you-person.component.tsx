import { writtenCode } from "@shared/utils/code-format.util";
import type { IsThisYouPersonProps } from "./types/is-this-you-person.types";
import { initials } from "./utils/initials.util";
import styles from "./is-this-you-person.component.module.css";

/** Who Xovê thinks it is: their face (picture or initials) over the banner's edge, their name, their code. */
export function IsThisYouPerson({ name, code, picture }: IsThisYouPersonProps) {
  return (
    <div className={styles.who}>
      {picture ? (
        <img className={styles.face} src={picture} alt="" referrerPolicy="no-referrer" />
      ) : (
        <span className={styles.face} aria-hidden="true">
          {initials(name)}
        </span>
      )}
      <b className={styles.name}>{name}</b>
      <span className={styles.code}>{writtenCode(code)}</span>
    </div>
  );
}
