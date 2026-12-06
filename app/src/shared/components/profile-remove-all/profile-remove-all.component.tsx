import { ActionPill } from "@shared/components/action-pill";
import { REMOVE_ALL_WORDS } from "./constants/profile-remove-all.constants";
import { useAskFirst } from "./hooks/use-ask-first.hook";
import styles from "./profile-remove-all.component.module.css";
import type { ProfileRemoveAllProps } from "./types/profile-remove-all.types";

/**
 * "Remove all", at the foot of my previous names. It asks first, in place: the row gives way to what it
 * does ("They're gone for good, for everyone.") with Remove all and Cancel side by side, and the panel
 * grows to fit. Cancel puts the row back.
 */
export function ProfileRemoveAll({ onRemoveAll }: ProfileRemoveAllProps) {
  const { asking, ask, back, done, restBox, askBox } = useAskFirst();
  const confirm = () => {
    done();
    onRemoveAll();
  };

  return (
    <div className={styles.foot}>
      <div className={styles.fold} data-shown={!asking || undefined} inert={asking || undefined}>
        <div ref={restBox} className={styles.inner}>
          <button type="button" className={styles.all} onClick={ask} aria-hidden={asking || undefined}>
            {REMOVE_ALL_WORDS.removeAll}
          </button>
        </div>
      </div>
      <div className={styles.fold} data-shown={asking || undefined} inert={!asking || undefined}>
        <fieldset
          ref={askBox}
          className={styles.inner}
          aria-label={REMOVE_ALL_WORDS.question}
          aria-hidden={!asking || undefined}
        >
          <div className={styles.ask}>
            <p className={styles.line}>{REMOVE_ALL_WORDS.goneForGood}</p>
            <div className={styles.two}>
              <ActionPill size="xs" fill="red" onClick={confirm}>
                {REMOVE_ALL_WORDS.removeAll}
              </ActionPill>
              <ActionPill size="xs" fill="dark" onClick={back}>
                {REMOVE_ALL_WORDS.cancel}
              </ActionPill>
            </div>
          </div>
        </fieldset>
      </div>
    </div>
  );
}
