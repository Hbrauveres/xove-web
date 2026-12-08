import { useRef } from "react";
import { LayerBar } from "@shared/components/layer-bar";
import { ScrollThumb } from "@shared/components/scroll-thumb";
import styles from "./layer-scroll.component.module.css";
import type { LayerScrollProps } from "./types/layer-scroll.types";

/**
 * What scrolls in a layer: a box filling the rounded layer, with the bar at its top and the screen under it.
 * The browser's scrollbar is hidden; Xovê's is drawn over the content, clear of the layer's corners, so a
 * banner runs to the layer's edge.
 */
export function LayerScroll({ headingId, title, barTitle, onBack, children }: LayerScrollProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={scroller} className={styles.scroller}>
        <LayerBar headingId={headingId} title={title} barTitle={barTitle} scroller={scroller} onBack={onBack} />
        <div ref={content}>{children}</div>
      </div>
      <ScrollThumb scroller={scroller} content={content} />
    </>
  );
}
