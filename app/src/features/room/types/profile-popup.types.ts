import type { PersonCode } from "@services/xove-api-service";

/**
 * Where a profile popup goes: under what opened it (a chip under the stage), or over it (the stage's
 * info row, its left edge lined up).
 */
export type PopupSide = "below" | "above";

/**
 * A profile popup, open: whose, what opened it (focus goes back there) and, when it's placed by
 * something else, what it lines up with (the stage's info row, whatever was clicked in it).
 */
export type OpenedProfile = {
  code: PersonCode;
  anchor: HTMLElement;
  side: PopupSide;
  lineUp?: HTMLElement | undefined;
};
