import { type KeyboardEvent, useId, useRef, useState } from "react";
import type { PersonCode } from "@services/xove-api-service";
import { SearchField } from "@shared/components/search-field";
import { useOpenScreen } from "@shared/hooks/use-open-screen.hook";
import { useFloating } from "@shared/stores/floating-store";
import { HeaderSearchResults } from "../header-search-results";
import { SEARCH_PLACEHOLDER } from "./constants/header-search.constants";
import styles from "./header-search.component.module.css";
import { usePeopleSearch } from "./hooks/use-people-search.hook";

/**
 * Find someone: a field always open in the header's middle. What it finds shows under it; a
 * result, clicked or with Enter, opens that person's full profile: over the room from the room,
 * alone from a screen alone. Enter in the field opens the first. Escape or a press elsewhere hides
 * the results; the × empties it.
 */
export function HeaderSearch() {
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const listId = useId();
  const search = usePeopleSearch(text);
  const openScreen = useOpenScreen();
  const listing = shown && search.status !== "idle";
  useFloating({
    open: listing,
    kind: "opened",
    close: () => setShown(false),
    area: () => wrap.current,
    // The field itself: Escape gives the focus back to it, not to its ×.
    anchor: () => field.current,
  });
  const pick = (code: PersonCode) => {
    setText("");
    setShown(false);
    openScreen(`/u/${code}`);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const first = search.status === "done" ? search.results[0] : undefined;
    if (e.key === "Enter" && first) pick(first.code);
  };

  return (
    <div ref={wrap} className={styles.wrap} onFocus={() => setShown(true)}>
      <SearchField
        className={styles.field}
        value={text}
        onChange={(typed) => {
          setText(typed);
          setShown(true);
        }}
        placeholder={SEARCH_PLACEHOLDER}
        variant="header"
        inputRef={field}
        controls={listing ? listId : undefined}
        onKeyDown={onKeyDown}
      />
      {listing && <HeaderSearchResults id={listId} search={search} onPick={pick} />}
    </div>
  );
}
