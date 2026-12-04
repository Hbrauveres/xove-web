import { createPortal } from "react-dom";
import { useHeldPlace } from "./hooks/use-held-place.hook";
import { useShownMessage } from "./hooks/use-shown-message.hook";
import styles from "./toast.component.module.css";
import type { ToastProps } from "./types/toast.types";
import { heldEdges } from "./utils/held-edges.util";

/**
 * The toast: a frosted pill at the top centre of what holds it (of the window, on a page; of the
 * box it's `over`, drawn over everything), with an icon and a short message, read once by screen
 * readers. The live region is always there, so a message that arrives is announced.
 */
export function Toast({ page = false, over }: ToastProps) {
  const place = useHeldPlace(over);
  const { message, shown } = useShownMessage();

  const pill = (
    <output
      className={[styles.toast, page && styles.page, over && styles.over].filter(Boolean).join(" ")}
      style={heldEdges(place)}
      aria-live="polite"
      data-show={message ? true : undefined}
    >
      {shown && (
        <>
          {shown.icon && (
            <span className={styles.icon} aria-hidden="true">
              {shown.icon}
            </span>
          )}
          <span key={shown.id} className={styles.text}>
            {shown.text}
          </span>
        </>
      )}
    </output>
  );
  if (!over) return pill;
  return place ? createPortal(pill, place.host) : null;
}
