import { useCallback, useEffect, useRef, useState } from "react";
import { LiveBadge } from "@shared/components/live-badge";
import { SearchField } from "@shared/components/search-field";
import { FIND_A_NAME, FIND_A_NAME_PAST } from "./constants/find-a-name.constants";
import { nameHolds } from "./utils/name-filter.util";
import { PeopleLiveLine } from "../people-live-line";
import { PeopleSection } from "../people-section";
import { PeopleSeats } from "../people-seats";
import { PeopleWatchLine } from "../people-watch-line";
import { heardTalking } from "../../../utils/heard-talking.util";
import { useScrollMore } from "./hooks/use-scroll-more.hook";
import { cardFolded, cardPressed, cardsShut } from "./utils/one-card.util";
import { peopleSections } from "./utils/people-sections.util";
import { queueLine } from "./utils/queue-line.util";
import styles from "./people-list.component.module.css";
import type { OneCard, PeopleListProps } from "./types/people-list.types";

/**
 * The drawer's people: the seats, Find a name past 8, On screen and Watching (a section left empty
 * hides), and the waiting line pinned at the bottom; only the people between scroll. A press on a
 * row unfolds their card, one at a time. When the drawer folds, an open card folds first: the drawer waits
 * while a card is on screen.
 */
export function PeopleList({ facts, folding, onCardShown }: PeopleListProps) {
  const [find, setFind] = useState("");
  const [card, setCard] = useState<OneCard>({ open: null, next: null, shown: null });
  // React's "adjust state when a prop changes": the drawer starting to fold shuts the card.
  const [shutFor, setShutFor] = useState(folding);
  if (folding !== shutFor) {
    setShutFor(folding);
    if (folding) setCard(cardsShut);
  }
  const shown = card.shown !== null;
  useEffect(() => {
    onCardShown(shown);
    // Gone (the Chat tab), its card is gone too.
    return () => onCardShown(false);
  }, [shown, onCardShown]);
  const scroller = useRef<HTMLElement>(null);
  const { onScreen, watching } = peopleSections(facts);
  const live = onScreen.filter((s) => nameHolds(s.person.name, find));
  const rest = watching.filter((w) => nameHolds(w.person.name, find));
  const more = useScrollMore(scroller, live.length + rest.length);
  const press = (id: string) => setCard((c) => cardPressed(c, id));
  const folded = useCallback(() => setCard(cardFolded), []);
  const rowOf = (id: string) => ({ id, open: card.open === id, onToggle: () => press(id), onFolded: folded });
  const onScreenRows = live.map((s) => ({
    ...rowOf(s.person.id),
    person: s.person,
    mine: s.person.id === facts.meId,
    live: true,
    talking: heardTalking(s, facts.hearOf(s.person.id), facts.meTalking),
    line: <PeopleLiveLine sharer={s} />,
    end: <LiveBadge variant="preview" />,
  }));
  const watchingRows = rest.map((w) => ({
    ...rowOf(w.person.id),
    person: w.person,
    mine: w.mine,
    live: false,
    // No voice is sent without a stream today; the rule still says whose face would light.
    talking: heardTalking({ isMe: w.mine }, facts.hearOf(w.person.id), facts.meTalking),
    line: <PeopleWatchLine note={w.line} />,
  }));

  return (
    <div className={styles.list}>
      {facts.seats && <PeopleSeats seats={facts.seats} />}
      {facts.people.length > FIND_A_NAME_PAST && (
        <SearchField value={find} onChange={setFind} placeholder={FIND_A_NAME} variant="panel" />
      )}
      <section ref={scroller} className={styles.scroll} aria-label="People here" data-more={more}>
        <PeopleSection label="On screen" rows={onScreenRows} />
        <PeopleSection label="Watching" rows={watchingRows} />
      </section>
      {facts.seats && (
        <p className={styles.waiting} data-waiting={facts.seats.waiting > 0 || undefined}>
          {queueLine(facts.seats.waiting)}
        </p>
      )}
    </div>
  );
}
