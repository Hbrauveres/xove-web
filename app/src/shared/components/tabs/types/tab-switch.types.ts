/** Where a switch between panels is: still, fading out, gliding to the new height, fading in. */
export type SwitchPhase = "idle" | "out" | "glide" | "in";

/** The panel on screen and the switch's step. */
export type TabSwitch<K extends string> = { shown: K; phase: SwitchPhase };
