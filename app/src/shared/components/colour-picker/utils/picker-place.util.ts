import { PICKER } from "../constants/colour-picker.constants";
import type { PickerPlace } from "../types/colour-picker.types";

type Box = { left: number; top: number; bottom: number };
type Window = { width: number; height: number; scale?: number };

/**
 * Where the picker floats: under its button, or over it with no room below; always inside the window.
 * Its sizes are at 1×, grown by the window's `scale` (the room's; 1 by default).
 */
export function pickerPlace(button: Box, window: Window, at1x = PICKER): PickerPlace {
  const k = window.scale ?? 1;
  const size = { width: at1x.width * k, height: at1x.height * k, gap: at1x.gap * k, margin: at1x.margin * k };
  const left = Math.max(size.margin, Math.min(button.left, window.width - size.width - size.margin));
  const below = button.bottom + size.gap;
  const fitsBelow = below + size.height + size.margin <= window.height;
  const above = button.top - size.gap - size.height;
  const top = fitsBelow || above < size.margin ? below : above;
  return { left, top: Math.max(size.margin, top) };
}
