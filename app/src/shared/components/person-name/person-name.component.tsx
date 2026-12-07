import { Tooltip } from "@shared/components/tooltip";
import styles from "./person-name.component.module.css";
import type { PersonNameProps } from "./types/person-name.types";

/**
 * A person's name, the same everywhere: the whole name, never wider than about 20 characters
 * (`--name-width`) or its place, cut with "…" past that. A cut name says itself whole in the app's
 * tooltip, which pops; a name that fits gets none. Marked `data-name`: a control holding it (a row, a
 * button) watches only it for a cut (`ONLY_THE_NAME`).
 */
export function PersonName({ name, tip = true, className }: PersonNameProps) {
  const text = (
    <span className={[styles.name, className].filter(Boolean).join(" ")} data-name="">
      {name}
    </span>
  );
  if (!tip) return text;
  return (
    <Tooltip text={name} cutOnly>
      {text}
    </Tooltip>
  );
}
