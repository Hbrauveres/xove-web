import { HUNDRED } from "../constants/colour-picker.constants";

/** A share from 0 to 1 in whole percent. */
export const wholePercent = (share: number) => Math.round(share * HUNDRED);

/** A share from 0 to 1 as a CSS percentage, `"42%"`. */
export const percent = (share: number) => `${wholePercent(share)}%`;

/** A slider's whole percent, as text, back to a share from 0 to 1. */
export const shareOf = (value: string) => Number(value) / HUNDRED;
