import { Icon } from "@shared/components/icon";
import { Tooltip } from "@shared/components/tooltip";
import { useCopy } from "@shared/hooks/use-copy.hook";
import { writtenCode } from "@shared/utils/code-format.util";
import styles from "./profile-actions.component.module.css";
import type { ProfileActionsProps } from "./types/profile-actions.types";
import { codeCopied, openLabel } from "./utils/profile-actions-copy.util";

/**
 * A profile's actions, as icons beside the name, each saying its whole act when pointed at: copy the
 * code; open the page (in a new tab, so the room stays); on my own, edit.
 */
export function ProfileActions({ name, code, mine, onPage = false, onEdit }: ProfileActionsProps) {
  const copy = useCopy();
  return (
    <span className={styles.actions}>
      <Tooltip text="Copy profile code">
        <button
          type="button"
          className={styles.action}
          aria-label="Copy profile code"
          onClick={() => void copy(writtenCode(code), codeCopied(name, code, mine))}
        >
          <Icon name="copy" />
        </button>
      </Tooltip>
      {mine && onEdit && (
        <Tooltip text="Edit your profile">
          <button type="button" className={styles.action} aria-label="Edit your profile" onClick={onEdit}>
            <Icon name="pencil" />
          </button>
        </Tooltip>
      )}
      {mine && !onEdit && (
        <Tooltip text="Edit your profile">
          <a
            className={styles.action}
            href="/profile?edit"
            target="_blank"
            rel="noopener"
            aria-label="Edit your profile"
          >
            <Icon name="pencil" />
          </a>
        </Tooltip>
      )}
      {!mine && !onPage && (
        <Tooltip text={openLabel(name)}>
          <a className={styles.action} href={`/u/${code}`} target="_blank" rel="noopener" aria-label={openLabel(name)}>
            <Icon name="open" />
          </a>
        </Tooltip>
      )}
    </span>
  );
}
