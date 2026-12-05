import { useRef } from "react";
import { LockButton } from "@shared/components/lock-button";
import styles from "./profile-banner-cover.component.module.css";
import { COVER_COPY } from "./constants/profile-banner-cover.constants";
import { useDotDrag } from "./hooks/use-dot-drag.hook";
import type { ProfileBannerCoverProps } from "./types/profile-banner-cover.types";
import { canMove, shownPlaces } from "../../utils/dot-place.util";

/**
 * The editor's cover: the banner as it would show, in its 3 : 1 shape, with a numbered dot where each colour sits.
 * A dot is dragged, or moved by the arrow keys; its place lock waits behind it, slides out to its top right when
 * it's pointed at, and stays out while locked. With one colour, or on Image, there are no dots.
 */
export function ProfileBannerCover({ paint, dots, onMove, onLockPlace, plain, children }: ProfileBannerCoverProps) {
  const cover = useRef<HTMLDivElement>(null);
  const { handlersFor, dragging } = useDotDrag(cover, dots, onMove);
  const showDots = !plain && dots.count > 1;
  return (
    <div
      ref={cover}
      className={styles.cover}
      style={{ background: paint }}
      data-cover
      data-dragging={dragging || undefined}
    >
      {children}
      {showDots &&
        shownPlaces(dots).map((place, i) => {
          const locked = !canMove(dots, i);
          return (
            <div
              key={i}
              className={styles.dot}
              style={{ left: `${place.x}%`, top: `${place.y}%`, background: dots.colours[i]?.colour }}
            >
              <LockButton
                className={styles.lock}
                label={COVER_COPY.lock(i + 1)}
                locked={locked}
                onToggle={() => onLockPlace(i)}
              />
              <button
                type="button"
                className={styles.handle}
                aria-label={COVER_COPY.dot(i + 1)}
                aria-disabled={locked || undefined}
                {...handlersFor(i)}
              >
                {i + 1}
              </button>
            </div>
          );
        })}
    </div>
  );
}
