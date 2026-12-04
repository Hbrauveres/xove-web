import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { SearchField } from "@shared/components/search-field";
import { Tooltip } from "@shared/components/tooltip";
import { useRoll } from "@shared/hooks/use-roll.hook";
import { useFloating } from "@shared/stores/floating-store";
import { useProfilePopup } from "../../../hooks/use-profile-popup.hook";
import { RoomProfilePopup } from "../../room/room-profile-popup";
import { HeaderSearchResults } from "../header-search-results";
import { SEARCH_BUTTON, SEARCH_PLACEHOLDER } from "./constants/header-search.constants";
import styles from "./header-search.component.module.css";
import { usePeopleSearch } from "./hooks/use-people-search.hook";
import type { HeaderSearchProps } from "./types/header-search.types";

/**
 * Find someone: the magnifier unrolls leftward into a field, its right end where the button was, and
 * rolls back into the button as it folds (at once with reduced motion).
 * What it finds shows under it; a result opens that person's profile beside it. Escape, the × or a
 * press elsewhere folds it back.
 */
export function HeaderSearch({ meId }: HeaderSearchProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const { mounted, rolledOut } = useRoll(open);
  const search = usePeopleSearch(open ? text : "");
  const popup = useProfilePopup("beside");
  const fold = () => {
    setOpen(false);
    setText("");
  };
  useFloating({ open, kind: "opened", close: fold, area: () => wrap.current, anchor: () => wrap.current });
  // Opening puts the keyboard in the field; folding gives it back to the button once it's back.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) {
      field.current?.focus();
      wasOpen.current = true;
    } else if (!mounted && wasOpen.current) {
      button.current?.focus();
      wasOpen.current = false;
    }
  }, [open, mounted]);

  return (
    <div ref={wrap} className={styles.wrap} data-rolled={rolledOut ? "out" : "up"}>
      {mounted ? (
        <SearchField
          className={[styles.field, rolledOut && styles.out].filter(Boolean).join(" ")}
          value={text}
          onChange={setText}
          placeholder={SEARCH_PLACEHOLDER}
          variant="header"
          inputRef={field}
          controls={listId}
          onClear={fold}
        />
      ) : (
        <Tooltip text={SEARCH_BUTTON}>
          <IconButton ref={button} variant="header" aria-label={SEARCH_BUTTON} onClick={() => setOpen(true)}>
            <Icon name="search" size={18} />
          </IconButton>
        </Tooltip>
      )}
      {open && search.status !== "idle" && <HeaderSearchResults id={listId} search={search} onPick={popup.open} />}
      {popup.opened && <RoomProfilePopup opened={popup.opened} meId={meId} onClose={popup.close} />}
    </div>
  );
}
