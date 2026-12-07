import { PersonName } from "@shared/components/person-name";
import { useState } from "react";
import { ControlLabel } from "@shared/components/control-label";
import { Dropdown } from "@shared/components/dropdown";
import { Face } from "@shared/components/face";
import { PanelSection } from "@shared/components/panel-section";
import { PersonRow } from "@shared/components/person-row";
import { SearchField } from "@shared/components/search-field";
import { nameHolds } from "../../../utils/name-filter.util";
import { FIND_A_NAME, FIND_A_NAME_PAST } from "../../../constants/find-a-name.constants";
import styles from "./stage-watchers-list.component.module.css";
import type { StageWatchersListProps } from "./types/stage-watchers-list.types";
import { watchersOrder } from "./utils/watchers-order.util";

/**
 * Everyone watching the stream on the stage, me first; each row opens their profile. Past 8, a
 * field finds a name and the list scrolls.
 */
export function StageWatchersList(props: StageWatchersListProps) {
  const { open, onClose, anchor, sharerName, watchers, meId, onProfile } = props;
  const [find, setFind] = useState("");
  const close = () => {
    onClose();
    setFind("");
  };
  return (
    <Dropdown open={open} label={`Watching ${sharerName}`} anchor={anchor} align="start" up onClose={close}>
      <PanelSection className={styles.head}>
        {/* Who and how many: two pieces, apart, never joined by a dot. */}
        <ControlLabel className={styles.title}>
          <span>
            Watching <PersonName name={sharerName} />
          </span>
          <span className={styles.count}>{watchers.length}</span>
        </ControlLabel>
        {watchers.length > FIND_A_NAME_PAST && (
          <SearchField value={find} onChange={setFind} placeholder={FIND_A_NAME} variant="panel" />
        )}
      </PanelSection>
      <PanelSection scroll className={styles.list}>
        <ul className={styles.people}>
          {watchersOrder(watchers, meId)
            .filter((p) => nameHolds(p.name, find))
            .map((p) => (
              <li key={p.id}>
                <PersonRow
                  face={<Face name={p.name} hue={p.hue} photo={p.picture} size={28} />}
                  name={
                    <>
                      <PersonName name={p.name} tip={false} />
                      {p.id === meId && <span className={styles.you}> (you)</span>}
                    </>
                  }
                  pickLabel={p.id === meId ? "Your profile" : `${p.name}'s profile`}
                  onPick={(row) => onProfile(p.id, row)}
                  tip={p.name}
                />
              </li>
            ))}
        </ul>
      </PanelSection>
    </Dropdown>
  );
}
