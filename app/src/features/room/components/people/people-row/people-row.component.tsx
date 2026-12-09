import { useCallback, useRef } from "react";
import { Face } from "@shared/components/face";
import { PersonName } from "@shared/components/person-name";
import { PersonRow } from "@shared/components/person-row";
import { PeopleCard } from "../people-card";
import { ROW_FACE } from "./constants/people-row.constants";
import { useCardInView } from "./hooks/use-card-in-view.hook";
import { useCardReady } from "./hooks/use-card-ready.hook";
import { useUnfold } from "./hooks/use-unfold.hook";
import styles from "./people-row.component.module.css";
import type { PeopleRowProps } from "./types/people-row.types";

/**
 * Someone in the drawer: their row, lit only when pointed at; a press unfolds their profile card in
 * its place, step by step (waiting blank for their whole profile, then growing once), and the card folds
 * back into the row, the keyboard back on it.
 */
export function PeopleRow({ person, mine, live, talking, line, end, open, onToggle, onFolded }: PeopleRowProps) {
  const holder = useRef<HTMLDivElement>(null);
  const folded = useCallback(() => {
    holder.current?.querySelector<HTMLElement>("button")?.focus();
    onFolded();
  }, [onFolded]);
  const { entry, ready } = useCardReady(person.id, open);
  const { shown, phase } = useUnfold(open, holder, folded, ready);
  useCardInView(holder, shown, phase);

  return (
    <div ref={holder} className={styles.holder} data-phase={phase} data-shown={shown}>
      {shown === "card" ? (
        <PeopleCard code={person.id} entry={entry} mine={mine} live={live} talking={talking} onFold={onToggle} />
      ) : (
        <PersonRow
          className={styles.row}
          onPick={onToggle}
          tip={person.name}
          pickLabel={mine ? "Your profile" : `${person.name}'s profile`}
          face={
            <Face
              name={person.name}
              hue={person.hue}
              photo={person.picture}
              size={ROW_FACE}
              onAir={live}
              talking={talking}
            />
          }
          name={
            <>
              <PersonName name={person.name} tip={false} />
              {mine && <span className={styles.you}> (you)</span>}
            </>
          }
          line={line}
          end={end}
        />
      )}
    </div>
  );
}
