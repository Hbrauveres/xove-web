import type { CssVars } from "@shared/types/css-vars.types";
import styles from "./entry-glow.component.module.css";
import type { EntryGlowProps } from "./types/entry-glow.types";

/**
 * The banner's glow behind a card before the room ("Is this you?", Set up your profile): the same banner, blurred
 * and brighter, a little above the card; or, given a paint (a banner being edited), that paint.
 */
export function EntryGlow({ children, paint }: EntryGlowProps) {
  const style: CssVars | undefined = paint ? { "--glow-paint": paint } : undefined;
  return (
    <div className={styles.glow} style={style} data-glow aria-hidden="true">
      {!paint && children}
    </div>
  );
}
