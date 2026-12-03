import { ControlLabel } from "@shared/components/control-label";
import { Face } from "@shared/components/face";
import { Panel } from "@shared/components/panel";
import { PanelSection } from "@shared/components/panel-section";
import { PersonRow } from "@shared/components/person-row";
import { writtenCode } from "@shared/utils/code-format.util";
import { hueOf } from "@shared/utils/person-colour.util";
import styles from "./header-search-results.component.module.css";
import type { HeaderSearchResultsProps } from "./types/header-search-results.types";
import { noneFound, searchHeading } from "./utils/search-message.util";

/**
 * What the header's search found, under its field, as wide as it: each person with their picture,
 * name and code (the one place a code is written, so two Marinas can be told apart); or why none.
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
            <ControlLabel className={styles.heading}>{searchHeading(search.text, search.results)}</ControlLabel>
            <ul className={styles.list}>
              {search.results.map((person) => (
                <li key={person.code}>
                  <PersonRow
                    face={<Face name={person.name} hue={hueOf(person.code)} photo={person.picture} size={32} />}
                    name={person.name}
                    line={writtenCode(person.code)}
                    pickLabel={`${person.name}, ${writtenCode(person.code)}`}
                    onPick={(row) => onPick(person.code, row)}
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
