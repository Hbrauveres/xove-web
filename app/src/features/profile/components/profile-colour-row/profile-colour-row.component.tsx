import { useRef, useState } from "react";
import { ColourPicker } from "@shared/components/colour-picker";
import { LockButton } from "@shared/components/lock-button";
import { Slider } from "@shared/components/slider";
import styles from "./profile-colour-row.component.module.css";
import { ROW_COPY } from "./constants/profile-colour-row.constants";
import type { ProfileColourRowProps } from "./types/profile-colour-row.types";

/**
 * One colour of the banner: its swatch, which opens Xovê's colour picker, with its lock beside it; its strength,
 * with its lock at the slider's end. Nothing is hidden: a row past the Palette's count is greyed in place, and a
 * locked part can't be changed by hand.
 */
export function ProfileColourRow({
  index,
  colour,
  locks,
  unused,
  plain,
  onColour,
  onStrength,
  onLock,
}: ProfileColourRowProps) {
  const swatch = useRef<HTMLButtonElement>(null);
  const [picking, setPicking] = useState(false);
  const n = index + 1;
  const open = picking && !locks.colour && !unused;
  return (
    <div className={styles.row} data-unused={unused || undefined}>
      <span className={styles.pair}>
        <button
          ref={swatch}
          type="button"
          className={styles.swatch}
          style={{ background: colour.colour }}
          aria-label={ROW_COPY.colour(n)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-disabled={locks.colour || undefined}
          disabled={unused}
          onClick={() => setPicking(!open && !locks.colour)}
        />
        <LockButton
          label={ROW_COPY.keepColour(n)}
          locked={locks.colour}
          disabled={unused}
          onToggle={() => onLock("colour")}
        />
      </span>
      <Slider
        className={styles.strength}
        aria-label={ROW_COPY.strength(n)}
        value={colour.strength}
        disabled={unused || plain || locks.strength}
        onChange={(e) => onStrength(Number(e.target.value))}
      />
      <LockButton
        label={ROW_COPY.keepStrength(n)}
        locked={locks.strength}
        disabled={unused || plain}
        onToggle={() => onLock("strength")}
      />
      <ColourPicker
        open={open}
        anchor={swatch}
        colour={colour.colour}
        label={ROW_COPY.colour(n)}
        onChange={onColour}
        onClose={() => setPicking(false)}
      />
    </div>
  );
}
