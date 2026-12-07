import { PersonName } from "@shared/components/person-name";
import { ControlLabel } from "@shared/components/control-label";
import { Face } from "@shared/components/face";
import { Panel } from "@shared/components/panel";
import { PanelSection } from "@shared/components/panel-section";
import { PersonRow } from "@shared/components/person-row";
import { writtenCode } from "@shared/utils/code-format.util";
import { hueOf } from "@shared/utils/person-colour.util";
import styles from "./header-search-results.component.module.css";
import type { HeaderSearchResultsProps } from "./types/header-search-results.types";
import { RESULTS_HEADING } from "./constants/search-results.constants";
import { noneFound } from "./utils/search-message.util";

/**
 * What the header's search found, under its field, as wide as it: each person with their picture,
 * name and code (the one place a code is written, so two Marinas can be told apart), under "People"
 * for a name or a code; or why none.
 */
export function HeaderSearchResults({ search, id, onPick }: HeaderSearchResultsProps) {
  return (
    <Panel id={id} className={styles.results} aria-live="polite">
      <PanelSection scroll>
        {search.status === "failed" && <p className={styles.note}>{search.message}</p>}
        {search.status === "done" && search.results.length === 0 && (
          <p className={styles.note}>{noneFound(search.text)}</p>
        )}
        {search.status === "done" && search.results.length > 0 && (
          <>
            <ControlLabel className={styles.heading}>{RESULTS_HEADING}</ControlLabel>
            <ul className={styles.list} aria-label={RESULTS_HEADING}>
              {search.results.map((person) => (
                <li key={person.code}>
                  <PersonRow
                    face={<Face name={person.name} hue={hueOf(person.code)} photo={person.picture} size={32} />}
                    name={<PersonName name={person.name} tip={false} />}
                    line={writtenCode(person.code)}
                    onPick={() => onPick(person.code)}
                    tip={person.name}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </PanelSection>
    </Panel>
  );
}
