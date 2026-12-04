import { Icon } from "@shared/components/icon";
import { SoftCard } from "@shared/components/soft-card";
import { Tooltip } from "@shared/components/tooltip";
import { useCopy } from "@shared/hooks/use-copy.hook";
import { writtenCode } from "@shared/utils/code-format.util";
import { codeCopied } from "./utils/code-copied.util";
import styles from "./profile-code-card.component.module.css";
import type { ProfileCodeCardProps } from "./types/profile-code-card.types";

/** A profile's code, in a small card of its own, with a button that copies it (layout B). */
export function ProfileCodeCard({ name, code, mine }: ProfileCodeCardProps) {
  const copy = useCopy();
  return (
    <SoftCard title="Profile code" note={`Friends find ${mine ? "you" : "them"} by it.`}>
      <div className={styles.line}>
        <span className={styles.code}>{writtenCode(code)}</span>
        <Tooltip text="Copy profile code">
          <button
            type="button"
            className={styles.copy}
            aria-label="Copy profile code"
            onClick={() => void copy(writtenCode(code), codeCopied(name, code, mine))}
          >
            <Icon name="copy" size={16} />
          </button>
        </Tooltip>
      </div>
    </SoftCard>
  );
}
