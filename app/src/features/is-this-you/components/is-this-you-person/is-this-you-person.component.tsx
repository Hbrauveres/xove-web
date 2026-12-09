import { Face } from "@shared/components/face";
import { writtenCode } from "@shared/utils/code-format.util";
import type { IsThisYouPersonProps } from "./types/is-this-you-person.types";
import styles from "./is-this-you-person.component.module.css";

/** Who Xovê thinks it is: their face (picture or initials) over the banner's edge, their name, their code. */
export function IsThisYouPerson({ name, code, picture }: IsThisYouPersonProps) {
  return (
    <div className={styles.who}>
      <Face look="tile" name={name} photo={picture} />
      <b className={styles.name}>{name}</b>
      <span className={styles.code}>{writtenCode(code)}</span>
    </div>
  );
}
