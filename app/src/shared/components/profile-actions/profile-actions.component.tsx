import { Button } from "@shared/components/button";
import { Icon } from "@shared/components/icon";
import { Tooltip } from "@shared/components/tooltip";
import { useCopy } from "@shared/hooks/use-copy.hook";
import { writtenCode } from "@shared/utils/code-format.util";
import styles from "./profile-actions.component.module.css";
import type { ProfileActionsProps } from "./types/profile-actions.types";
import { codeCopied, openLabel } from "./utils/profile-actions-copy.util";

/**
 * A profile's actions, as icons beside the name, each saying its whole act when pointed at: copy the
 * code; open the page (in a new tab, so the room stays); on my own, edit. On a page, buttons with words.
 */
export function ProfileActions({ name, code, mine, onPage = false, onEdit }: ProfileActionsProps) {
  const copy = useCopy();
  const copyCode = () => void copy(writtenCode(code), codeCopied(name, code, mine));
  // On a page, its words on buttons: "Copy profile code", and on my own "Edit profile".
  if (onPage)
    return (
      <span className={styles.page}>
        <Button variant="ghost" size="sm" onClick={copyCode}>
          Copy profile code <Icon name="copy" size={16} />
        </Button>
        {mine && onEdit && (
          <Button size="sm" onClick={onEdit}>
            Edit profile <Icon name="pencil" size={16} />
          </Button>
        )}
      </span>
    );
  return (
    <span className={styles.actions}>
      <Tooltip text="Copy profile code">
        <button type="button" className={styles.action} aria-label="Copy profile code" onClick={copyCode}>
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
      {!mine && (
        <Tooltip text={openLabel(name)}>
          <a className={styles.action} href={`/u/${code}`} target="_blank" rel="noopener" aria-label={openLabel(name)}>
            <Icon name="open" />
          </a>
        </Tooltip>
      )}
    </span>
  );
}
