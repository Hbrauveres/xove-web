import { Face } from "@shared/components/face";
import { writtenCode } from "@shared/utils/code-format.util";
import { hueOf } from "@shared/utils/person-colour.util";
import styles from "./entry-person.component.module.css";
import { ENTRY_FACE } from "./constants/entry-person.constants";
import type { EntryPersonProps } from "./types/entry-person.types";

/**
 * A person on a page before the room ("Is this you?", Set up your profile): their round face (photo or initial, in
 * their colour) with a dark edge, over the banner's lower edge, then their name and their code.
 * Where it sits over the banner is its page's.
 */
export function EntryPerson({ name, code, picture }: EntryPersonProps) {
  return (
    <div className={styles.who}>
      <span className={styles.face}>
        <Face name={name} hue={hueOf(code)} photo={picture} size={ENTRY_FACE} />
      </span>
      <b className={styles.name}>{name}</b>
      <span className={styles.code}>{writtenCode(code)}</span>
    </div>
  );
}
