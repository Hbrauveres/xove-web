import { useRef, useState } from "react";
import { Icon } from "@shared/components/icon";
import { NameButton } from "@shared/components/name-button";
import { PersonName } from "@shared/components/person-name";
import { ProfilePreviousNames } from "@shared/components/profile-previous-names";
import { Tooltip } from "@shared/components/tooltip";
import { useFloating } from "@shared/stores/floating-store";
import styles from "./profile-name.component.module.css";
import type { ProfileNameProps } from "./types/profile-name.types";

/**
 * A person's name, and a small arrow right after it when they had others: it opens their previous
 * names under it, one floating thing inside what holds it (Escape or a press outside closes it). In
 * the popup, the name itself opens the full profile, capped like every name; on the page, the one
 * place a name is never cut, it's whole, wrapping when it must.
 */
export function ProfileName({
  name,
  previousNames,
  hiddenNames = [],
  place,
  onRemove,
  onRemoveAll,
  onOpen,
  openLabel,
  children,
}: ProfileNameProps) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useFloating({ open, kind: "opened", close, area: () => area.current, anchor: () => anchor.current });
  const Heading = place === "page" ? "h1" : "h2";

  return (
    <div className={`${styles.line} ${styles[place]}`}>
      <Heading className={styles.name}>
        {onOpen ? (
          <NameButton name={name} label={openLabel ?? name} onOpen={onOpen} />
        ) : place === "page" ? (
          name
        ) : (
          <PersonName name={name} />
        )}
      </Heading>
      {previousNames.length + hiddenNames.length > 0 && (
        <span ref={anchor} className={styles.anchor}>
          <Tooltip text="Previous names" hidden={open}>
            <button
              type="button"
              className={styles.arrow}
              aria-label="Previous names"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <Icon name="chevron-fine" />
            </button>
          </Tooltip>
          {open && (
            <div ref={area}>
              <ProfilePreviousNames
                from={anchor}
                previousNames={previousNames}
                hiddenNames={hiddenNames}
                onRemove={onRemove}
                onRemoveAll={onRemoveAll}
              />
            </div>
          )}
        </span>
      )}
      {children}
    </div>
  );
}
