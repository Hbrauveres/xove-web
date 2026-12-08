import { useCallback, useRef, useState } from "react";
import { LiveBadge } from "@shared/components/live-badge";
import { PersonName } from "@shared/components/person-name";
import { SearchField } from "@shared/components/search-field";
import { FIND_A_NAME, FIND_A_NAME_PAST } from "./constants/find-a-name.constants";
import { nameHolds } from "./utils/name-filter.util";
import { PeopleHeading } from "../people-heading";
import { PeopleLiveLine } from "../people-live-line";
import { PeopleRow } from "../people-row";
import { PeopleSeats } from "../people-seats";
import { useScrollMore } from "./hooks/use-scroll-more.hook";
import { cardFolded, cardPressed } from "./utils/one-card.util";
import { peopleSections } from "./utils/people-sections.util";
import { queueLine } from "./utils/queue-line.util";
import styles from "./people-list.component.module.css";
import type { OneCard, PeopleListProps } from "./types/people-list.types";

/**
 * The drawer's people: the seats, Find a name past 8, On screen and Watching (a section left empty
 * hides), and the waiting line pinned at the bottom; only the people between scroll. A press on a
 * row unfolds their card, one at a time.
 */
export function PeopleList({ facts }: PeopleListProps) {
  const [find, setFind] = useState("");
  const [card, setCard] = useState<OneCard>({ open: null, next: null });
  const scroller = useRef<HTMLDivElement>(null);
  const { onScreen, watching } = peopleSections(facts);
  const live = onScreen.filter((s) => nameHolds(s.person.name, find));
  const rest = watching.filter((w) => nameHolds(w.person.name, find));
  const more = useScrollMore(scroller, live.length + rest.length);
  const press = (id: string) => setCard((c) => cardPressed(c, id));
  const folded = useCallback(() => setCard(cardFolded), []);
  const row = { onFolded: folded };

  return (
    <div className={styles.list}>
      {facts.seats && <PeopleSeats seats={facts.seats} />}
      {facts.people.length > FIND_A_NAME_PAST && (
        <SearchField value={find} onChange={setFind} placeholder={FIND_A_NAME} variant="panel" />
      )}
      <div
        ref={scroller}
        className={styles.scroll}
        data-scroll="slim"
        role="region"
        aria-label="People here"
        data-more={more}
      >
        {live.length > 0 && (
          <section className={styles.section}>
            <PeopleHeading count={live.length}>On screen</PeopleHeading>
            <ul className={styles.rows} aria-label="On screen">
              {live.map((s) => (
                <li key={s.person.id}>
                  <PeopleRow
                    {...row}
                    person={s.person}
                    mine={s.person.id === facts.meId}
                    live
                    talking={s.person.id === facts.meId && facts.meTalking}
                    line={<PeopleLiveLine sharer={s} />}
                    end={<LiveBadge variant="preview" />}
                    open={card.open === s.person.id}
                    onToggle={() => press(s.person.id)}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        {rest.length > 0 && (
          <section className={styles.section}>
            <PeopleHeading count={rest.length}>Watching</PeopleHeading>
            <ul className={styles.rows} aria-label="Watching">
              {rest.map((w) => (
                <li key={w.person.id}>
                  <PeopleRow
                    {...row}
                    person={w.person}
                    mine={w.mine}
                    live={false}
                    line={
                      w.line.name ? (
                        <>
                          {w.line.words} <PersonName name={w.line.name} tip={false} />
                        </>
                      ) : (
                        w.line.words
                      )
                    }
                    open={card.open === w.person.id}
                    onToggle={() => press(w.person.id)}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {facts.seats && (
        <p className={styles.waiting} data-waiting={facts.seats.waiting > 0 || undefined}>
          {queueLine(facts.seats.waiting)}
        </p>
      )}
    </div>
  );
}
