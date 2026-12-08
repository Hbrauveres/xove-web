import { useRef } from "react";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import styles from "./layer-bar.component.module.css";
import { useLayerBarState } from "./hooks/use-layer-bar-state.hook";
import type { LayerBarProps } from "./types/layer-bar.types";

/**
 * A layer's bar. At the top of the page it floats, frosted, in from the edges; once the page has scrolled it
 * glides into a slim, darker strip joined to the layer's top, and back at the top it floats again. The page
 * under it never moves: the bar sits in a holder of no height. The back arrow is the app's round button; the
 * title is the bar's (a profile's "User profile"), crossing over to the person's name once their name has
 * scrolled under the bar. Screen readers hear the screen's own name.
 */
export function LayerBar({ headingId, title, barTitle, scroller, onBack }: LayerBarProps) {
  const bar = useRef<HTMLDivElement>(null);
  const swaps = barTitle !== undefined && barTitle !== title;
  const { scrolled, named } = useLayerBarState(scroller, bar, swaps);
  return (
    <div className={styles.hold}>
      <div ref={bar} className={styles.bar} data-scrolled={scrolled || undefined}>
        <IconButton variant="round" size="m" aria-label="Back" onClick={onBack}>
          <Icon name="back" size={16} />
        </IconButton>
        <h2 id={headingId} className={styles.where} data-named={named || undefined}>
          <span data-said>{title}</span>
          <span className={styles.screen} aria-hidden="true">
            {swaps ? barTitle : title}
          </span>
          {swaps && (
            <span className={styles.name} aria-hidden="true">
              {title}
            </span>
          )}
        </h2>
      </div>
    </div>
  );
}
