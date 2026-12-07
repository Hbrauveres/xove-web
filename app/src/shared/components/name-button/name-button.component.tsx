import { Tooltip } from "@shared/components/tooltip";
import styles from "./name-button.component.module.css";
import type { NameButtonProps } from "./types/name-button.types";

/**
 * A name that opens a full profile: it reads as the plain name, in its place's font, until pointed
 * at, when a subtle underline (thin, half see-through) shows it can be pressed. Capped like every
 * name (`--name-width`), a cut one says itself whole in the tooltip.
 */
export function NameButton({ name, label, onOpen }: NameButtonProps) {
  return (
    <Tooltip text={name} cutOnly>
      <button type="button" className={styles.name} aria-label={label} onClick={onOpen}>
        {name}
      </button>
    </Tooltip>
  );
}
