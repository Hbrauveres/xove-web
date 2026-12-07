import { useRef, useState } from "react";
import { Dropdown } from "@shared/components/dropdown";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { PanelSection } from "@shared/components/panel-section";
import { SearchField } from "@shared/components/search-field";
import { nameHolds } from "../../../utils/name-filter.util";
import { FIND_A_NAME, FIND_A_NAME_PAST } from "../../../constants/find-a-name.constants";
import { useProfilePopup } from "../../../hooks/use-profile-popup.hook";
import { RoomProfilePopup } from "../../room/room-profile-popup";
import { personName } from "../../../utils/person-name.util";
import { HeaderPersonRow } from "../header-person-row";
import { HeaderSeats } from "../header-seats";
import styles from "./header-people-button.component.module.css";
import { STREAMS } from "./constants/people-button.constants";
import type { HeaderPeopleButtonProps } from "./types/header-people-button.types";
import { isSharing } from "./utils/is-sharing.util";
import { peopleOrder } from "./utils/people-order.util";
import { personNote } from "./utils/person-note.util";
import { queueLine } from "../../people/people-list/utils/queue-line.util";

/**
 * Who's here: a people icon and the number. It opens the seats, everyone with what they share or
 * watch (each row opens their profile), and the queue; past 8 people, a field finds a name.
 */
export function HeaderPeopleButton({ people, meId, sharing, watchingOf, seats, meTalking }: HeaderPeopleButtonProps) {
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState("");
  const popup = useProfilePopup("beside");
  const anchor = useRef<HTMLDivElement>(null);
  const count = people.length;
  const who = { meId, nameOf: (id: string) => personName(people, id, "someone") };
  const close = () => {
    setOpen(false);
    setFind("");
  };

  return (
    <div ref={anchor} className={styles.wrap}>
      <IconButton
        variant="header"
        className={styles.button}
        aria-label={`${count} ${count === 1 ? "person" : "people"} here`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="people" size={18} />
        <span className={styles.count}>{count}</span>
      </IconButton>

      <Dropdown open={open} label="Here now" anchor={anchor} onClose={close}>
        {seats && (
          <PanelSection className={styles.head}>
            <HeaderSeats seats={seats} />
          </PanelSection>
        )}
        {count > FIND_A_NAME_PAST && (
          <PanelSection className={styles.find}>
            <SearchField value={find} onChange={setFind} placeholder={FIND_A_NAME} variant="panel" />
          </PanelSection>
        )}
        <PanelSection scroll className={styles.list}>
          <ul className={styles.people}>
            {peopleOrder(people, meId, sharing)
              .filter((p) => nameHolds(p.name, find))
              .map((p) => (
                <li key={p.id}>
                  <HeaderPersonRow
                    person={p}
                    mine={p.id === meId}
                    onAir={isSharing(sharing[p.id])}
                    talking={p.id === meId && !!meTalking}
                    note={personNote(p.id, sharing, watchingOf, who)}
                    kinds={STREAMS.filter((kind) => sharing[p.id]?.[kind])}
                    onProfile={(row) => popup.open(p.id, row)}
                  />
                </li>
              ))}
          </ul>
        </PanelSection>
        {seats && <PanelSection className={styles.foot}>{queueLine(seats.waiting)}</PanelSection>}
      </Dropdown>
      {popup.opened && <RoomProfilePopup opened={popup.opened} meId={meId} onClose={popup.close} />}
    </div>
  );
}
