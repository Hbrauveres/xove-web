import styles from "./scroll-thumb.component.module.css";
import { useScrollThumb } from "./hooks/use-scroll-thumb.hook";
import { useThumbDrag } from "./hooks/use-thumb-drag.hook";
import type { ScrollThumbProps } from "./types/scroll-thumb.types";

/**
 * Xovê's scrollbar, drawn over the content: the browser's is hidden where this one is used, so nothing takes a
 * lane beside the page and a picture runs to the edge. A 4 px bar 3 px from the edge, clear of a rounded box's
 * corners; brighter while the box is pointed at or the bar dragged; it can be dragged. Wheel, keys and touch
 * scroll as before: only the drawing is ours. It shows only when the content doesn't fit.
 */
export function ScrollThumb({ scroller, content, page = false }: ScrollThumbProps) {
  const { thumb, lit } = useScrollThumb(scroller, content, page);
  const { dragging, onPointerDown } = useThumbDrag(scroller, page);
  return (
    <div
      className={`${styles.thumb} ${page ? styles.page : styles.box}`}
      data-scroll-thumb={page ? "page" : "box"}
      data-lit={lit || dragging || undefined}
      hidden={!thumb.shown}
      aria-hidden="true"
      style={{ height: thumb.length, transform: `translateY(${thumb.offset}px)` }}
      onPointerDown={onPointerDown}
    />
  );
}
