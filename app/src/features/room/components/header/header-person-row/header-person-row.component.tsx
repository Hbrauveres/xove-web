import { PersonName } from "@shared/components/person-name";
import { Face } from "@shared/components/face";
import { PersonRow } from "@shared/components/person-row";
import { HeaderStreamIcons } from "../header-stream-icons";
import styles from "./header-person-row.component.module.css";
import type { HeaderPersonRowProps } from "./types/header-person-row.types";

/** One person in "Here now": their face, name and what they do; pressed, it opens their profile. */
export function HeaderPersonRow({ person: p, mine, onAir, talking, note, kinds, onProfile }: HeaderPersonRowProps) {
  return (
    <PersonRow
      onPick={onProfile}
      tip={p.name}
      pickLabel={mine ? "Your profile" : `${p.name}'s profile`}
      face={<Face name={p.name} hue={p.hue} photo={p.picture} size={30} onAir={onAir} talking={talking} />}
      name={
        <>
          <PersonName name={p.name} tip={false} />
          {mine && <span className={styles.you}> (you)</span>}
        </>
      }
      line={
        note.name ? (
          <>
            {note.words} <PersonName name={note.name} tip={false} />
          </>
        ) : (
          note.words
        )
      }
      end={<HeaderStreamIcons kinds={kinds} />}
    />
  );
}
