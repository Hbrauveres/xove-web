import type { ReactNode } from "react";

export type EntryLitProps = {
  /** Whose beat: LIVE's (7 s), or the mark's beside it (9 s, a little ahead). */
  beat: "live" | "mark";
  children: ReactNode;
};
