import { PICKER } from "../constants/colour-picker.constants";
import type { PickerPlace } from "../types/colour-picker.types";

type Box = { left: number; top: number; bottom: number };
type Window = { width: number; height: number };

/** Where the picker floats: under its button, or over it with no room below; always inside the window. */
export function pickerPlace(button: Box, window: Window, size = PICKER): PickerPlace {
  const left = Math.max(size.margin, Math.min(button.left, window.width - size.width - size.margin));
  const below = button.bottom + size.gap;
  const fitsBelow = below + size.height + size.margin <= window.height;
  const above = button.top - size.gap - size.height;
  const top = fitsBelow || above < size.margin ? below : above;
  return { left, top: Math.max(size.margin, top) };
}
