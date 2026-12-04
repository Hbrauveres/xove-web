import type { PersonCode } from "@services/xove-api-service";

/** Where a profile popup goes: beside what opened it (a row in a panel), or under it (a name on the stage). */
export type PopupSide = "beside" | "below";

/** A profile popup, open: whose, and what opened it (focus goes back there). */
export type OpenedProfile = { code: PersonCode; anchor: HTMLElement; side: PopupSide };
