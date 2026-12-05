import { useRef } from "react";
import { useFloating } from "@shared/stores/floating-store";
import styles from "./colour-picker.component.module.css";
import { HEX_LENGTH, HUE, PICKER_COPY, READY_COLOURS, SQUARE_SLIDERS } from "./constants/colour-picker.constants";
import { useAreaDrag } from "./hooks/use-area-drag.hook";
import { usePickerColour } from "./hooks/use-picker-colour.hook";
import { usePickerPlace } from "./hooks/use-picker-place.hook";
import type { ColourPickerProps } from "./types/colour-picker.types";
import { hsvToHex } from "./utils/hsv.util";
import { percent, shareOf, wholePercent } from "./utils/percent.util";

/**
 * Xovê's own colour picker, never the browser's: a small card under its button, with a saturation and brightness
 * square (its two sliders for the keyboard), a hue bar, the colour's code and eight ready colours. Esc or a press
 * outside closes only it.
 */
export function ColourPicker({ open, anchor, colour, label, onChange, onClose }: ColourPickerProps) {
  const card = useRef<HTMLDialogElement>(null);
  const place = usePickerPlace(anchor, open);
  const { hsv, code, pick, pickHex, type, leaveCode } = usePickerColour(colour, onChange);
  const drag = useAreaDrag(({ x, y }) => pick({ ...hsv, s: x, v: 1 - y }));
  useFloating({ open, kind: "opened", close: onClose, area: () => card.current, anchor: () => anchor.current });
  if (!open || !place) return null;
  return (
    <dialog ref={card} open aria-label={label} className={styles.picker} style={{ left: place.left, top: place.top }}>
      <div className={styles.square} style={{ backgroundColor: hsvToHex({ ...hsv, s: 1, v: 1 }) }} {...drag}>
        <i className={styles.dot} style={{ left: percent(hsv.s), top: percent(1 - hsv.v), background: colour }} />
        {SQUARE_SLIDERS.map(({ part, name }) => (
          <input
            key={part}
            data-said
            type="range"
            aria-label={name}
            value={wholePercent(hsv[part])}
            onChange={(e) => pick({ ...hsv, [part]: shareOf(e.target.value) })}
          />
        ))}
      </div>
      <input
        type="range"
        className={styles.hue}
        aria-label={PICKER_COPY.hue}
        max={HUE.highest}
        step="any"
        value={hsv.h}
        onChange={(e) => pick({ ...hsv, h: Number(e.target.value) })}
      />
      <div className={styles.row}>
        <span className={styles.now} style={{ background: colour }} />
        <input
          className={styles.code}
          value={code}
          maxLength={HEX_LENGTH}
          spellCheck={false}
          aria-label={PICKER_COPY.code}
          onChange={(e) => type(e.target.value)}
          onBlur={leaveCode}
        />
      </div>
      <fieldset aria-label={PICKER_COPY.ready} className={styles.ready}>
        {READY_COLOURS.map((ready) => (
          <button
            key={ready.colour}
            type="button"
            aria-label={ready.name}
            aria-pressed={ready.colour === colour}
            style={{ background: ready.colour }}
            onClick={() => pickHex(ready.colour)}
          />
        ))}
      </fieldset>
    </dialog>
  );
}
