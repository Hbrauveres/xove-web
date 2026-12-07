import type { LabelHTMLAttributes, Ref } from "react";
import type { IconName } from "@shared/types/icon.types";

export interface SwitchProps extends Omit<LabelHTMLAttributes<HTMLLabelElement>, "onToggle"> {
  /** What it turns on and off: shown beside it, and its name. */
  label: string;
  checked: boolean;
  /**
   * An icon before the words, for a setting in a menu of actions (the comments' menu): the row then takes a menu
   * row's type. Without one, the settings row as it is (Ambilight).
   */
  icon?: IconName | undefined;
  onToggle: () => void;
  /** Can't be used here: greyed, and a click says why (the piece using it decides). */
  unavailable?: boolean | undefined;
  ref?: Ref<HTMLLabelElement> | undefined;
}
