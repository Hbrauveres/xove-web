import { useRef, useState } from "react";
import { ColourPicker } from "@shared/components/colour-picker";
import { LockButton } from "@shared/components/lock-button";
import { Slider } from "@shared/components/slider";
import styles from "./profile-colour-row.component.module.css";
import { ROW_COPY } from "./constants/profile-colour-row.constants";
import type { ProfileColourRowProps } from "./types/profile-colour-row.types";

/**
 * One colour of the banner: its swatch, which opens Xovê's colour picker, with its lock beside it; its strength,
 * with its lock at the slider's end. A locked part can't be changed by hand. Only the colours in use have a row, one
 * colour included: its strength makes it a spotlight (workspace spec 0296).
 */
export function ProfileColourRow({ index, colour, locks, onColour, onStrength, onLock }: ProfileColourRowProps) {
  const swatch = useRef<HTMLButtonElement>(null);
  const [picking, setPicking] = useState(false);
  const n = index + 1;
  const open = picking && !locks.colour;
  return (
    <div className={styles.row}>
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
          onClick={() => setPicking(!open && !locks.colour)}
        />
        <LockButton label={ROW_COPY.keepColour(n)} locked={locks.colour} onToggle={() => onLock("colour")} />
      </span>
      <Slider
        className={styles.strength}
        aria-label={ROW_COPY.strength(n)}
        value={colour.strength}
        disabled={locks.strength}
        onChange={(e) => onStrength(Number(e.target.value))}
      />
      <LockButton label={ROW_COPY.keepStrength(n)} locked={locks.strength} onToggle={() => onLock("strength")} />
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
