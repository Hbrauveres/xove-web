import { useState } from "react";
import { HEX_CODE } from "../constants/colour-picker.constants";
import type { Hsv } from "../types/colour-picker.types";
import { hexToHsv, hsvToHex } from "../utils/hsv.util";

/**
 * The picker's colour: held as hue, saturation and brightness, so a grey keeps its hue; the code as it's typed,
 * set once it's whole. A colour from outside (a roll of the dice) is followed.
 */
export function usePickerColour(colour: string, onChange: (colour: string) => void) {
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(colour));
  const [code, setCode] = useState(colour);
  const [shown, setShown] = useState(colour);
  // React's "adjust state when a prop changes" (ADR-0128): once per new input, guarded by the one last seen.
  if (colour !== shown) {
    setShown(colour);
    setCode(colour);
    if (hsvToHex(hsv) !== colour) setHsv(hexToHsv(colour, hsv.h));
  }
  const pick = (next: Hsv) => {
    const hex = hsvToHex(next);
    setHsv(next);
    setShown(hex);
    setCode(hex);
    onChange(hex);
  };
  const type = (text: string) => {
    setCode(text);
    const match = HEX_CODE.exec(text.trim());
    if (match) pick(hexToHsv(`#${match[1]}`, hsv.h));
  };
  const pickHex = (hex: string) => pick(hexToHsv(hex, hsv.h));
  const leaveCode = () => setCode(colour);
  return { hsv, code, pick, pickHex, type, leaveCode };
}
