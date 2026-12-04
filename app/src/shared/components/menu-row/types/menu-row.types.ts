import type { AriaRole } from "react";
import type { IconName } from "../../../types/icon.types";

/** One action in a menu. */
export interface MenuRowProps {
  icon: IconName;
  /** What it does, in words: shown, and its name. */
  label: string;
  /** Set by the menu it's in: `menuitem` in a menu, none in a dialog. */
  role?: AriaRole | undefined;
  onPick: () => void;
  /** Why it can't be used now: dimmed, said in its tooltip and, on a click, in a toast. */
  unavailable?: string | undefined;
}
